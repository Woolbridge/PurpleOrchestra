import {
  AfterViewChecked,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import {
  ModelOption,
  OrchestratorChatMessageApi,
  OrchestratorProvider,
  OrchestratorService,
  OrchestratorSessionDetail,
  OrchestratorSessionSummary,
  OrchestratorSettingsRead,
} from '../../core/services/orchestrator.service';

export type MessageRole = 'user' | 'assistant' | 'system' | 'error';
export type ToolStatus = 'calling' | 'done' | 'error';

export interface ToolCall {
  callId: string;
  name: string;
  args: Record<string, unknown>;
  result?: unknown;
  success?: boolean;
  status: ToolStatus;
  expanded: boolean;
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  toolCalls?: ToolCall[];
}

interface WsEvent {
  type: string;
  [key: string]: unknown;
}

interface SettingsForm {
  provider: OrchestratorProvider;
  model: string;
  apiKey: string;
}

@Component({
  selector: 'app-orchestrator',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './orchestrator.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrchestratorComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('messagesEnd') private messagesEndRef!: ElementRef<HTMLElement>;

  private cdr = inject(ChangeDetectorRef);
  private orchestratorService = inject(OrchestratorService);

  messages: ChatMessage[] = [];
  sessions: OrchestratorSessionSummary[] = [];
  inputText = '';
  currentSessionId = '';
  currentSessionTitle = 'New orchestration chat';
  isThinking = false;
  isBootstrapping = true;
  isLoadingSession = false;
  isSavingSettings = false;
  showSettings = false;
  settingsError = '';
  settingsSummary: OrchestratorSettingsRead | null = null;
  connectionStatus: 'connecting' | 'connected' | 'disconnected' | 'error' = 'connecting';
  settingsForm: SettingsForm = {
    provider: 'openrouter',
    model: 'claude-sonnet-4-6',
    apiKey: '',
  };

  private ws: WebSocket | null = null;
  private shouldScroll = false;
  private activeAssistantId: string | null = null;
  private pendingToolCalls: Map<string, ToolCall> = new Map();

  ngOnInit(): void {
    void this.bootstrap();
  }

  ngOnDestroy(): void {
    this.closeSocket();
  }

  ngAfterViewChecked(): void {
    if (this.shouldScroll) {
      this.scrollToBottom();
      this.shouldScroll = false;
    }
  }

  async createNewChat(): Promise<void> {
    if (this.isLoadingSession) return;
    this.isLoadingSession = true;
    this.cdr.markForCheck();
    try {
      const detail = await firstValueFrom(this.orchestratorService.createSession());
      await this.refreshSessions();
      this.applySession(detail);
      this.connect(detail.id);
    } catch (error) {
      this.pushMessage({ role: 'error', content: this.errorMessage(error) });
    } finally {
      this.isLoadingSession = false;
      this.cdr.markForCheck();
    }
  }

  async openSession(sessionId: string): Promise<void> {
    if (!sessionId || this.isLoadingSession) return;
    if (sessionId === this.currentSessionId && this.connectionStatus === 'connected') return;

    this.isLoadingSession = true;
    this.cdr.markForCheck();
    try {
      const detail = await firstValueFrom(this.orchestratorService.getSession(sessionId));
      this.applySession(detail);
      this.connect(sessionId);
    } catch (error) {
      this.pushMessage({ role: 'error', content: this.errorMessage(error) });
    } finally {
      this.isLoadingSession = false;
      this.cdr.markForCheck();
    }
  }

  reconnect(): void {
    if (!this.currentSessionId) return;
    this.pendingToolCalls.clear();
    this.activeAssistantId = null;
    this.isThinking = false;
    this.connect(this.currentSessionId);
  }

  send(): void {
    const text = this.inputText.trim();
    if (!text || this.isThinking || this.connectionStatus !== 'connected' || !this.currentSessionId) return;

    this.pushMessage({ role: 'user', content: text });
    this.optimisticallyUpdateSession(text);
    this.inputText = '';
    this.isThinking = true;
    this.pendingToolCalls.clear();
    this.activeAssistantId = null;

    this.ws?.send(JSON.stringify({ type: 'chat', message: text }));
    this.cdr.markForCheck();
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.send();
    }
  }

  openSettings(): void {
    if (!this.settingsSummary) return;
    this.settingsError = '';
    this.settingsForm = {
      provider: this.settingsSummary.provider,
      model: this.settingsSummary.model,
      apiKey: '',
    };
    this.showSettings = true;
    this.cdr.markForCheck();
  }

  closeSettings(): void {
    if (this.isSavingSettings) return;
    this.showSettings = false;
    this.settingsError = '';
    this.cdr.markForCheck();
  }

  async saveSettings(): Promise<void> {
    if (!this.settingsForm.model.trim()) {
      this.settingsError = 'Model is required.';
      this.cdr.markForCheck();
      return;
    }

    this.isSavingSettings = true;
    this.settingsError = '';
    this.cdr.markForCheck();
    try {
      this.settingsSummary = await firstValueFrom(this.orchestratorService.updateSettings({
        provider: this.settingsForm.provider,
        model: this.settingsForm.model.trim(),
        api_key: this.settingsForm.apiKey.trim() || undefined,
      }));
      this.showSettings = false;
      this.reconnect();
    } catch (error) {
      this.settingsError = this.errorMessage(error);
    } finally {
      this.isSavingSettings = false;
      this.cdr.markForCheck();
    }
  }

  toggleToolCall(tc: ToolCall): void {
    tc.expanded = !tc.expanded;
    this.cdr.markForCheck();
  }

  formatJson(value: unknown): string {
    try {
      return JSON.stringify(value, null, 2);
    } catch {
      return String(value);
    }
  }

  toolIcon(name: string): string {
    if (name.startsWith('caldera')) return 'bolt';
    if (name.startsWith('kali')) return 'terminal';
    if (name.startsWith('wazuh')) return 'manage_search';
    return 'build';
  }

  toolLabel(name: string): string {
    return name.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  providerLabel(provider: OrchestratorProvider | null | undefined): string {
    const match = this.settingsSummary?.available_providers.find(option => option.value === provider);
    if (match) return match.label;
    const defaults: Record<string, string> = {
      anthropic: 'Anthropic', openrouter: 'OpenRouter',
      gemini: 'Gemini', nvidia_nim: 'NVIDIA NIM',
    };
    return defaults[provider ?? ''] ?? String(provider ?? '');
  }

  get modelsForCurrentProvider(): ModelOption[] {
    const provider = this.settingsForm.provider;
    return this.settingsSummary?.available_models?.[provider] ?? [];
  }

  onProviderChange(): void {
    const models = this.modelsForCurrentProvider;
    if (models.length > 0) {
      this.settingsForm.model = models[0].value;
    }
  }

  formatSessionTimestamp(value: string): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return '';
    }
    return new Intl.DateTimeFormat(undefined, {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  }

  get activeProviderLabel(): string {
    return this.providerLabel(this.settingsSummary?.provider);
  }

  get statusColor(): string {
    switch (this.connectionStatus) {
      case 'connected':
        return 'bg-green-500';
      case 'connecting':
        return 'bg-yellow-500 animate-pulse';
      case 'disconnected':
        return 'bg-gray-500';
      case 'error':
        return 'bg-red-500';
    }
  }

  get statusLabel(): string {
    switch (this.connectionStatus) {
      case 'connected':
        return 'Connected';
      case 'connecting':
        return 'Connecting...';
      case 'disconnected':
        return 'Disconnected';
      case 'error':
        return 'Error';
    }
  }

  private async bootstrap(): Promise<void> {
    try {
      this.settingsSummary = await firstValueFrom(this.orchestratorService.getSettings());
      await this.refreshSessions();
      if (this.sessions.length > 0) {
        const detail = await firstValueFrom(this.orchestratorService.getSession(this.sessions[0].id));
        this.applySession(detail);
        this.connect(detail.id);
      } else {
        await this.createNewChat();
      }
    } catch (error) {
      this.connectionStatus = 'error';
      this.messages = [this.buildMessage({ role: 'error', content: this.errorMessage(error) })];
    } finally {
      this.isBootstrapping = false;
      this.cdr.markForCheck();
    }
  }

  private async refreshSessions(): Promise<void> {
    this.sessions = await firstValueFrom(this.orchestratorService.listSessions());
  }

  private applySession(detail: OrchestratorSessionDetail): void {
    this.currentSessionId = detail.id;
    this.currentSessionTitle = detail.title;
    this.messages = detail.messages.map(message => this.fromApiMessage(message));
    this.pendingToolCalls.clear();
    this.activeAssistantId = null;
    this.isThinking = false;
    this.shouldScroll = true;
  }

  private connect(sessionId: string): void {
    this.closeSocket();
    this.connectionStatus = 'connecting';
    const socket = new WebSocket(this.orchestratorService.buildWsUrl(sessionId));
    this.ws = socket;

    socket.onopen = () => {
      if (this.ws !== socket) return;
      this.connectionStatus = 'connected';
      this.cdr.markForCheck();
    };

    socket.onmessage = (event: MessageEvent) => {
      if (this.ws !== socket) return;
      try {
        const data = JSON.parse(event.data as string) as WsEvent;
        this.handleEvent(data);
      } catch {
        // Ignore malformed events
      }
    };

    socket.onerror = () => {
      if (this.ws !== socket) return;
      this.connectionStatus = 'error';
      this.isThinking = false;
      this.cdr.markForCheck();
    };

    socket.onclose = () => {
      if (this.ws !== socket) return;
      this.connectionStatus = 'disconnected';
      this.isThinking = false;
      this.cdr.markForCheck();
    };
  }

  private closeSocket(): void {
    if (!this.ws) return;
    this.ws.onopen = null;
    this.ws.onmessage = null;
    this.ws.onerror = null;
    this.ws.onclose = null;
    this.ws.close();
    this.ws = null;
  }

  private handleEvent(ev: WsEvent): void {
    switch (ev.type) {
      case 'connected':
        if (typeof ev['session_id'] === 'string') {
          this.currentSessionId = ev['session_id'];
        }
        if (typeof ev['title'] === 'string') {
          this.currentSessionTitle = ev['title'];
        }
        break;

      case 'history':
        this.currentSessionId = (ev['session_id'] as string) ?? this.currentSessionId;
        this.currentSessionTitle = (ev['title'] as string) ?? this.currentSessionTitle;
        this.messages = Array.isArray(ev['messages'])
          ? (ev['messages'] as OrchestratorChatMessageApi[]).map(message => this.fromApiMessage(message))
          : [];
        this.pendingToolCalls.clear();
        this.activeAssistantId = null;
        this.isThinking = false;
        break;

      case 'thinking':
        break;

      case 'tool_call': {
        const toolCall: ToolCall = {
          callId: ev['call_id'] as string,
          name: ev['name'] as string,
          args: (ev['args'] as Record<string, unknown>) ?? {},
          status: 'calling',
          expanded: false,
        };
        this.pendingToolCalls.set(toolCall.callId, toolCall);
        this.ensureAssistantMessage().toolCalls!.push(toolCall);
        break;
      }

      case 'tool_result': {
        const toolCall = this.pendingToolCalls.get(ev['call_id'] as string);
        if (toolCall) {
          toolCall.result = ev['output'];
          toolCall.success = ev['success'] as boolean;
          toolCall.status = toolCall.success ? 'done' : 'error';
        }
        break;
      }

      case 'assistant_message': {
        const message = this.ensureAssistantMessage();
        message.content = ev['content'] as string;
        break;
      }

      case 'done':
        this.isThinking = false;
        this.activeAssistantId = null;
        this.pendingToolCalls.clear();
        if (typeof ev['title'] === 'string') {
          this.currentSessionTitle = ev['title'];
        }
        void this.refreshSessions().then(() => this.cdr.markForCheck());
        break;

      case 'error':
        this.isThinking = false;
        this.activeAssistantId = null;
        this.pushMessage({ role: 'error', content: ev['message'] as string });
        void this.refreshSessions().then(() => this.cdr.markForCheck());
        break;

      case 'pong':
        break;
    }

    this.shouldScroll = true;
    this.cdr.markForCheck();
  }

  private ensureAssistantMessage(): ChatMessage {
    if (this.activeAssistantId) {
      const existing = this.messages.find(message => message.id === this.activeAssistantId);
      if (existing) return existing;
    }

    const message = this.buildMessage({ role: 'assistant', content: '' });
    message.toolCalls = [];
    this.messages.push(message);
    this.activeAssistantId = message.id;
    return message;
  }

  private pushMessage(partial: { role: MessageRole; content: string }): void {
    this.messages.push(this.buildMessage(partial));
    this.shouldScroll = true;
  }

  private buildMessage(partial: { role: MessageRole; content: string }): ChatMessage {
    return {
      id: this.makeId(),
      timestamp: new Date(),
      toolCalls: undefined,
      ...partial,
    };
  }

  private makeId(): string {
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  private fromApiMessage(message: OrchestratorChatMessageApi): ChatMessage {
    return {
      id: message.id,
      role: message.role,
      content: message.content,
      timestamp: new Date(message.timestamp),
      toolCalls: (message.toolCalls ?? []).map(toolCall => ({ ...toolCall })),
    };
  }

  private optimisticallyUpdateSession(userMessage: string): void {
    const now = new Date().toISOString();
    const session = this.sessions.find(item => item.id === this.currentSessionId);
    if (!session) return;

    if (session.title === 'New orchestration chat') {
      const nextTitle = this.deriveSessionTitle(userMessage);
      session.title = nextTitle;
      this.currentSessionTitle = nextTitle;
    }

    session.updated_at = now;
    session.message_count += 1;
    this.sessions = [...this.sessions].sort((left, right) => right.updated_at.localeCompare(left.updated_at));
  }

  private deriveSessionTitle(userMessage: string): string {
    const cleaned = userMessage.replace(/\s+/g, ' ').trim();
    if (cleaned.length <= 60) return cleaned;
    return `${cleaned.slice(0, 57).trimEnd()}...`;
  }

  private errorMessage(error: unknown): string {
    if (typeof error === 'string') return error;
    if (error && typeof error === 'object') {
      if ('error' in error && typeof error.error === 'object' && error.error && 'detail' in error.error) {
        const detail = (error.error as { detail?: unknown }).detail;
        if (typeof detail === 'string') return detail;
        if (Array.isArray(detail)) return detail.join(', ');
      }
      if ('message' in error && typeof error.message === 'string') {
        return error.message;
      }
    }
    return 'Something went wrong while talking to the orchestrator.';
  }

  private scrollToBottom(): void {
    try {
      this.messagesEndRef.nativeElement.scrollIntoView({ behavior: 'smooth' });
    } catch {
      // Ignore scrolling errors
    }
  }
}
