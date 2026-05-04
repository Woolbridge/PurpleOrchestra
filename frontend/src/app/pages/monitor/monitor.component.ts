import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  MonitorService, MonitorSettings, CatalogResponse,
  JobStatus, MonitorAlert, MappingData, RuleDetectionResult,
} from '../../core/services/monitor.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-monitor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './monitor.component.html',
})
export class MonitorComponent implements OnInit, OnDestroy {
  private monitorService = inject(MonitorService);

  // Settings
  settings: MonitorSettings | null = null;
  calderaUrl = '';
  wazuhUrl = '';
  indexPattern = 'wazuh-alerts-*';

  // Catalog
  agents: { paw: string; host: string; group: string; display: string }[] = [];
  abilities: { ability_id: string; name: string; display: string; tactic?: string; technique_id?: string }[] = [];
  adversaries: { adversary_id: string; name: string; display: string }[] = [];

  // Form state
  mode = 'ability';
  watchMode = 'all';
  selectedAgent = '';
  agentPaw = '';
  agentGroup = '';
  selectedAbility = '';
  abilityId = '';
  abilitySearch = '';
  showAbilityDropdown = false;
  selectedAdversary = '';
  adversaryId = '';
  obfuscator = 'plain-text';
  planner = 'batch';
  source = 'basic';
  jitter = '2/8';
  factsJson = '';
  wazuhAgentName = '';
  wazuhAgentId = '';
  ruleIds = '';
  keywords = '';
  windowSeconds = 300;
  pollSeconds = 10;
  graceSeconds = 10;

  // Job state
  currentJobId: string | null = null;
  jobState = '';
  jobSummary = '';
  logs: { timestamp: string; message: string }[] = [];
  alerts: MonitorAlert[] = [];
  exportUrl = '';
  exportName = '';
  ruleDetectionSummary: RuleDetectionResult[] = [];

  // Suggest rules state
  suggestingRules = false;
  suggestedRulesMethod = '';
  suggestedRuleDetails: { id: string; description: string; level: number }[] = [];

  // Selected ability metadata (for technique KPI)
  selectedAbilityData: { ability_id: string; name: string; display: string; tactic?: string; technique_id?: string } | null = null;

  // UI state
  statusMessage = 'Ready.';
  statusIsError = false;
  formErrors: string[] = [];
  loading = false;
  pollTimer: any = null;

  ngOnInit(): void {
    this.monitorService.getSettings().subscribe({
      next: (s) => {
        this.settings = s;
        this.calderaUrl = s.caldera_url;
        this.wazuhUrl = s.wazuh_url;
        this.indexPattern = s.index_pattern;
        this.obfuscator = s.defaults['obfuscator'] || 'plain-text';
        this.planner = s.defaults['planner'] || 'batch';
        this.source = s.defaults['source'] || 'basic';
        this.jitter = s.defaults['jitter'] || '2/8';
        this.syncMonitoringFields();
        this.refreshCatalog();
      },
      error: () => this.setStatus('Failed to load monitor settings.', true),
    });
  }

  ngOnDestroy(): void {
    if (this.pollTimer) {
      clearTimeout(this.pollTimer);
    }
  }

  // --- Mode changes ---

  onModeChange(): void {
    this.syncMonitoringFields();
    this.loadMapping();
  }

  syncMonitoringFields(): void {
    if (!this.settings) return;
    const profile = this.settings.monitoring_profiles[this.mode];
    if (profile) {
      this.windowSeconds = profile.window_seconds;
      this.pollSeconds = profile.poll_seconds;
      this.graceSeconds = profile.grace_seconds;
    }
  }

  get monitoringNote(): string {
    const modeLabel = this.mode === 'adversary'
      ? 'Adversary'
      : this.mode === 'manual'
        ? 'Manual'
        : 'Ability';
    return `${modeLabel} mode is set to watch for ${this.windowSeconds}s, refresh every ${this.pollSeconds}s, and keep a ${this.graceSeconds}s final sweep.`;
  }

  get watchModeNote(): string {
    return this.watchMode === 'mapped'
      ? 'Mapped rules mode checks only the rule IDs you entered or saved for the selected CALDERA object.'
      : 'All logs mode requires a Wazuh agent name or agent ID and returns every log in the timeframe.';
  }

  get labSnapshotNote(): string {
    const snapshot = this.settings?.lab_snapshot;
    if (!snapshot?.enabled) {
      return '';
    }
    if (!snapshot.configured) {
      return 'Lab snapshot reset is enabled on the backend, but the VM or snapshot name is not configured yet.';
    }
    return `Before each CALDERA launch, the backend reverts ${snapshot.vm_name} to snapshot ${snapshot.snapshot_name}, waits up to ${snapshot.domain_timeout_seconds}s for the VM, then up to ${snapshot.agent_timeout_seconds}s for CALDERA and Wazuh agents to come back.`;
  }

  // --- Catalog ---

  refreshCatalog(): void {
    this.setStatus('Refreshing CALDERA catalog...');
    this.formErrors = [];
    this.appendLocalLog('Refreshing agents, adversaries, and abilities from CALDERA.');
    this.monitorService.getCatalog(this.agentPaw).subscribe({
      next: (data) => {
        this.agents = data.agents;
        this.abilities = data.abilities;
        this.adversaries = data.adversaries;
        this.selectedAgent = data.selected_paw || '';
        this.agentPaw = data.selected_paw || '';
        const selected = this.agents.find(agent => agent.paw === this.agentPaw);
        this.agentGroup = selected?.group || '';
        if (!selected) {
          this.selectedAgent = '';
          this.agentPaw = '';
        }
        this.setStatus('CALDERA catalog refreshed.');
      },
      error: (err) => this.setStatus(err?.error?.detail || 'CALDERA refresh failed.', true),
    });
  }

  onAgentSelect(): void {
    const agent = this.agents.find(a => a.paw === this.selectedAgent);
    if (agent) {
      this.agentPaw = agent.paw;
      this.agentGroup = agent.group || '';
      if (agent.host && !this.wazuhAgentName) {
        this.wazuhAgentName = agent.host.toUpperCase();
        this.lookupWazuhAgent(true);
      }
      // Refresh abilities for this agent
      this.monitorService.getCatalog(agent.paw).subscribe({
        next: (data) => {
          this.abilities = data.abilities;
          this.selectedAgent = data.selected_paw || agent.paw;
          this.agentPaw = data.selected_paw || agent.paw;
        },
      });
    }
  }

  onAbilitySelect(): void {
    this.abilityId = this.selectedAbility;
    this.loadMapping();
  }

  get filteredAbilities() {
    const q = this.abilitySearch.toLowerCase().trim();
    if (!q) return this.abilities;
    return this.abilities.filter(a =>
      a.name.toLowerCase().includes(q) ||
      (a.tactic || '').toLowerCase().includes(q) ||
      (a.technique_id || '').toLowerCase().includes(q) ||
      a.ability_id.toLowerCase().includes(q)
    );
  }

  selectAbility(a: { ability_id: string; name: string; display: string; tactic?: string; technique_id?: string }): void {
    this.selectedAbility = a.ability_id;
    this.abilitySearch = a.name;
    this.selectedAbilityData = a;
    this.showAbilityDropdown = false;
    this.onAbilitySelect();
  }

  clearAbilitySearch(): void {
    this.abilitySearch = '';
    this.selectedAbility = '';
    this.abilityId = '';
    this.selectedAbilityData = null;
    this.showAbilityDropdown = false;
  }

  onAdversarySelect(): void {
    this.adversaryId = this.selectedAdversary;
    this.loadMapping();
  }

  // --- Wazuh agent lookup ---

  lookupWazuhAgent(force: boolean = false): void {
    const name = this.wazuhAgentName.trim().toUpperCase();
    this.wazuhAgentName = name;
    if (!name) return;
    if (!force && this.wazuhAgentId) return;
    this.monitorService.lookupAgent(name).subscribe({
      next: (data) => {
        if (data.agent_name) this.wazuhAgentName = data.agent_name;
        if (data.agent_id) this.wazuhAgentId = data.agent_id;
      },
    });
  }

  // --- Mappings ---

  loadMapping(): void {
    const objectId = this.mode === 'ability' ? this.abilityId : this.adversaryId;
    if (!objectId || this.mode === 'manual') return;
    this.monitorService.getMapping(this.mode, objectId).subscribe({
      next: (data: MappingData) => {
        if (data.rule_ids) this.ruleIds = data.rule_ids.join(', ');
        if (data.keywords) this.keywords = data.keywords.join(', ');
        if (data.wazuh_agent_name && !this.wazuhAgentName) this.wazuhAgentName = data.wazuh_agent_name;
        if (data.wazuh_agent_id && !this.wazuhAgentId) this.wazuhAgentId = data.wazuh_agent_id;
      },
    });
  }

  suggestRules(): void {
    const objectId = this.mode === 'ability' ? this.abilityId : this.adversaryId;
    if (!objectId || this.mode === 'manual') {
      this.formErrors = ['Select an ability or adversary before suggesting rules.'];
      return;
    }
    this.suggestingRules = true;
    this.suggestedRulesMethod = '';
    this.formErrors = [];
    this.monitorService.suggestRules(this.mode, objectId).subscribe({
      next: (data) => {
        this.suggestingRules = false;
        this.suggestedRulesMethod = data.method;
        this.suggestedRuleDetails = data.rule_details;
        if (data.rule_ids.length) {
          this.ruleIds = data.rule_ids.join(', ');
          this.setStatus(`Suggested ${data.rule_ids.length} rule(s) via ${data.method} matching.`);
          this.appendLocalLog(`AI suggested ${data.rule_ids.length} rule(s) via ${data.method} matching.`);
        } else {
          this.setStatus('No matching rules found for this ability in rules.csv.', true);
        }
      },
      error: (err) => {
        this.suggestingRules = false;
        this.setStatus(err?.error?.detail || 'Rule suggestion failed.', true);
      },
    });
  }

  saveMapping(): void {
    if (this.mode === 'manual') {
      this.formErrors = ['Manual mode does not save CALDERA object mappings.'];
      return;
    }
    const objectId = this.mode === 'ability' ? this.abilityId : this.adversaryId;
    if (!objectId) {
      this.formErrors = ['Select or type an ability/adversary ID before saving.'];
      return;
    }
    this.monitorService.saveMapping(
      this.mode, objectId, this.ruleIds, this.keywords, this.wazuhAgentName, this.wazuhAgentId,
    ).subscribe({
      next: () => {
        this.formErrors = [];
        this.setStatus(`Saved mapping for ${this.mode} ${objectId}.`);
        this.appendLocalLog(`Saved mapping for ${this.mode} ${objectId}.`);
      },
      error: (err) => this.setStatus(err?.error?.detail || 'Failed to save mapping.', true),
    });
  }

  // --- Test connections ---

  testConnections(): void {
    this.formErrors = [];
    this.setStatus('Testing connections...');
    this.monitorService.testConnections().subscribe({
      next: (data) => {
        this.appendLocalLog(data.message);
        if (data.wazuh_search_path) this.appendLocalLog(`Wazuh search path: ${data.wazuh_search_path}`);
        this.setStatus(data.message);
      },
      error: (err) => this.setStatus(err?.error?.detail || 'Connection test failed.', true),
    });
  }

  // --- Launch & poll ---

  launchMonitor(): void {
    this.formErrors = [];
    this.alerts = [];
    this.logs = [];
    this.exportUrl = '';
    this.exportName = '';
    this.ruleDetectionSummary = [];

    // Auto-suggest rules when mapped mode has no rule IDs yet
    if (this.watchMode === 'mapped' && !this.ruleIds.trim() && this.mode !== 'manual') {
      const objectId = this.mode === 'ability' ? this.abilityId : this.adversaryId;
      if (!objectId) {
        this.formErrors = ['Select an ability or adversary before launching.'];
        return;
      }
      this.suggestingRules = true;
      this.setStatus('Auto-suggesting expected rules from rules.csv...');
      this.monitorService.suggestRules(this.mode, objectId).subscribe({
        next: (data) => {
          this.suggestingRules = false;
          if (data.rule_ids.length) {
            this.ruleIds = data.rule_ids.join(', ');
            this.suggestedRulesMethod = data.method;
            this.suggestedRuleDetails = data.rule_details;
            this.appendLocalLog(`Auto-suggested ${data.rule_ids.length} rule(s) via ${data.method} matching.`);
            this._doLaunch();
          } else {
            this.formErrors = ['No matching rules found in rules.csv. Add rule IDs manually or switch to All Logs mode.'];
            this.setStatus('No rules found for auto-mapping.', true);
          }
        },
        error: (err) => {
          this.suggestingRules = false;
          this.setStatus(err?.error?.detail || 'Rule suggestion failed.', true);
        },
      });
      return;
    }

    this._doLaunch();
  }

  private _doLaunch(): void {
    this.setStatus('Submitting launch...');
    this.monitorService.launch({
      mode: this.mode,
      watch_mode: this.watchMode,
      agent_paw: this.agentPaw,
      agent_group: this.agentGroup,
      ability_id: this.abilityId,
      adversary_id: this.adversaryId,
      technique_id: this.mode === 'ability' ? (this.selectedAbilityData?.technique_id || '') : '',
      tactic: this.mode === 'ability' ? (this.selectedAbilityData?.tactic || '') : '',
      obfuscator: this.obfuscator,
      planner: this.planner,
      source: this.source,
      jitter: this.jitter,
      facts_json: this.factsJson,
      wazuh_agent_name: this.wazuhAgentName,
      wazuh_agent_id: this.wazuhAgentId,
      rule_ids: this.ruleIds,
      keywords: this.keywords,
      index_pattern: this.indexPattern,
      window_seconds: this.windowSeconds,
      poll_seconds: this.pollSeconds,
      grace_seconds: this.graceSeconds,
    }).subscribe({
      next: (data) => {
        this.currentJobId = data.job_id;
        this.appendLocalLog(`Started job ${data.job_id}.`);
        this.setStatus(`Launch submitted. Refreshing telemetry every ${this.pollSeconds} seconds.`);
        this.pollJob();
      },
      error: (err) => {
        const detail = err?.error?.detail;
        if (Array.isArray(detail)) {
          this.formErrors = detail;
          this.setStatus(detail[0] || 'Launch failed.', true);
        } else {
          this.setStatus(detail || 'Launch failed.', true);
        }
      },
    });
  }

  pollJob(): void {
    if (!this.currentJobId) return;
    this.monitorService.getJobStatus(this.currentJobId).subscribe({
      next: (data) => {
        this.logs = data.logs || [];
        this.alerts = data.alerts || [];
        this.jobState = data.state;
        this.jobSummary = data.summary;
        if (data.rule_detection_summary?.length) {
          this.ruleDetectionSummary = data.rule_detection_summary;
        }
        if (data.export_url && data.export_name) {
          this.exportUrl = `${environment.apiUrl}${data.export_url}`;
          this.exportName = data.export_name;
        }
        if (data.state === 'completed') {
          this.setStatus(data.summary || 'Completed.');
          return;
        }
        if (data.state === 'failed') {
          this.setStatus(data.error || data.summary || 'Run failed.', true);
          return;
        }
        this.setStatus(data.summary || 'Run in progress...');
        const refreshMs = this.settings?.defaults['job_refresh_ms'] || 10000;
        this.pollTimer = setTimeout(() => this.pollJob(), refreshMs);
      },
      error: () => this.setStatus('Polling failed.', true),
    });
  }

  // --- Helpers ---

  private setStatus(message: string, isError = false): void {
    this.statusMessage = message;
    this.statusIsError = isError;
  }

  private appendLocalLog(message: string): void {
    this.logs = [...this.logs, { timestamp: new Date().toISOString(), message }];
  }

  get logsText(): string {
    if (!this.logs.length) return 'Waiting for a run.';
    return this.logs.map(l => `[${l.timestamp}] ${l.message}`).join('\n');
  }

  get isRunning(): boolean {
    return this.jobState === 'running' || this.jobState === 'queued';
  }

  get timingHelpText(): string {
    return 'You can override the default timing profile for this run. Detection Window controls how long we watch for alerts, Refresh Every controls polling cadence, and Final Sweep adds extra time after the main window for late-arriving alerts.';
  }

  get detectedCount(): number {
    return this.ruleDetectionSummary.filter(r => r.status === 'DETECTED').length;
  }

  get missedCount(): number {
    return this.ruleDetectionSummary.filter(r => r.status === 'MISSED').length;
  }

  get detectionRate(): number {
    if (!this.ruleDetectionSummary.length) return 0;
    return Math.round((this.detectedCount / this.ruleDetectionSummary.length) * 100);
  }

  formatDelay(delay: number | null | undefined): string {
    return delay != null ? delay.toFixed(1) + 's' : '—';
  }
}
