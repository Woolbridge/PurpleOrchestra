import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiService } from './api.service';

export type OrchestratorProvider = 'anthropic' | 'openrouter' | 'gemini' | 'nvidia_nim';
export type OrchestratorMessageRole = 'user' | 'assistant' | 'system' | 'error';
export type OrchestratorToolStatus = 'calling' | 'done' | 'error';

export interface OrchestratorToolCallApi {
  callId: string;
  name: string;
  args: Record<string, unknown>;
  result?: unknown;
  success?: boolean;
  status: OrchestratorToolStatus;
  expanded: boolean;
}

export interface OrchestratorChatMessageApi {
  id: string;
  role: OrchestratorMessageRole;
  content: string;
  timestamp: string;
  toolCalls: OrchestratorToolCallApi[];
}

export interface OrchestratorSessionSummary {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  message_count: number;
}

export interface OrchestratorSessionDetail extends OrchestratorSessionSummary {
  messages: OrchestratorChatMessageApi[];
}

export interface ProviderOption {
  value: OrchestratorProvider;
  label: string;
}

export interface ModelOption {
  value: string;
  label: string;
}

export interface OrchestratorSettingsRead {
  provider: OrchestratorProvider;
  model: string;
  has_api_key: boolean;
  masked_api_key: string;
  available_providers: ProviderOption[];
  available_models: Record<OrchestratorProvider, ModelOption[]>;
}

export interface OrchestratorSettingsUpdate {
  provider: OrchestratorProvider;
  model: string;
  api_key?: string;
}

@Injectable({ providedIn: 'root' })
export class OrchestratorService {
  private api = inject(ApiService);

  listSessions(): Observable<OrchestratorSessionSummary[]> {
    return this.api.get<OrchestratorSessionSummary[]>('/api/orchestrator/sessions');
  }

  createSession(): Observable<OrchestratorSessionDetail> {
    return this.api.post<OrchestratorSessionDetail>('/api/orchestrator/sessions', {});
  }

  getSession(sessionId: string): Observable<OrchestratorSessionDetail> {
    return this.api.get<OrchestratorSessionDetail>(`/api/orchestrator/sessions/${sessionId}`);
  }

  getSettings(): Observable<OrchestratorSettingsRead> {
    return this.api.get<OrchestratorSettingsRead>('/api/orchestrator/settings');
  }

  updateSettings(body: OrchestratorSettingsUpdate): Observable<OrchestratorSettingsRead> {
    return this.api.put<OrchestratorSettingsRead>('/api/orchestrator/settings', body);
  }

  private buildDefaultWsUrl(): string {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${protocol}//${window.location.host}/ws/orchestrator`;
  }

  buildWsUrl(sessionId?: string): string {
    const baseUrl = (environment as { wsUrl?: string }).wsUrl ?? this.buildDefaultWsUrl();
    const url = new URL(baseUrl);
    if (sessionId) {
      url.searchParams.set('session_id', sessionId);
    }
    return url.toString();
  }
}
