import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface LabSnapshotSettings {
  enabled: boolean;
  configured: boolean;
  vm_name: string;
  snapshot_name: string;
  domain_timeout_seconds: number;
  agent_timeout_seconds: number;
  boot_wait_seconds: number;
  poll_seconds: number;
}

export interface MonitorSettings {
  caldera_url: string;
  wazuh_url: string;
  index_pattern: string;
  monitoring_profiles: Record<string, { window_seconds: number; poll_seconds: number; grace_seconds: number }>;
  defaults: Record<string, any>;
  lab_snapshot: LabSnapshotSettings;
}

export interface CatalogResponse {
  agents: { paw: string; host: string; group: string; display: string }[];
  abilities: { ability_id: string; name: string; display: string; tactic?: string; technique_id?: string }[];
  adversaries: { adversary_id: string; name: string; display: string }[];
  selected_paw: string;
}

export interface TestConnectionsResponse {
  ok: boolean;
  caldera_url: string;
  wazuh_url: string;
  wazuh_backend: string;
  wazuh_search_path: string;
  message: string;
  error?: string;
}

export interface AgentLookupResponse {
  agent_name: string;
  agent_id: string;
}

export interface MonitorAlert {
  doc_id: string;
  timestamp: string;
  rule_id: string;
  rule_level: string;
  rule_description: string;
  agent_name: string;
  agent_id: string;
  full_log: string;
}

export interface MonitorLogEntry {
  timestamp: string;
  message: string;
}

export interface RuleDetectionResult {
  rule_id: string;
  status: 'DETECTED' | 'MISSED';
  detection_delay: number | null;
}

export interface SuggestRulesResponse {
  rule_ids: string[];
  rule_details: { id: string; description: string; level: number }[];
  method: 'keyword' | 'mitre' | 'both' | 'none';
}

export interface JobStatus {
  id: string;
  mode: string;
  title: string;
  state: string;
  created_at: string;
  updated_at: string;
  logs: MonitorLogEntry[];
  alerts: MonitorAlert[];
  error: string;
  summary: string;
  export_name: string;
  export_url: string;
  rule_detection_summary: RuleDetectionResult[];
}

export interface LaunchRequest {
  mode: string;
  watch_mode: string;
  agent_paw: string;
  agent_group: string;
  ability_id: string;
  adversary_id: string;
  technique_id?: string;
  tactic?: string;
  obfuscator: string;
  planner: string;
  source: string;
  jitter: string;
  facts_json: string;
  wazuh_agent_name: string;
  wazuh_agent_id: string;
  rule_ids: string;
  keywords: string;
  index_pattern: string;
  window_seconds?: number;
  poll_seconds?: number;
  grace_seconds?: number;
}

export interface MappingData {
  rule_ids?: string[];
  keywords?: string[];
  wazuh_agent_name?: string;
  wazuh_agent_id?: string;
}

@Injectable({ providedIn: 'root' })
export class MonitorService {
  private api = inject(ApiService);

  getSettings(): Observable<MonitorSettings> {
    return this.api.get<MonitorSettings>('/api/monitor/settings');
  }

  getCatalog(agentPaw: string = ''): Observable<CatalogResponse> {
    return this.api.post<CatalogResponse>('/api/monitor/catalog', { agent_paw: agentPaw });
  }

  testConnections(): Observable<TestConnectionsResponse> {
    return this.api.post<TestConnectionsResponse>('/api/monitor/test-connections', {});
  }

  lookupAgent(agentName: string): Observable<AgentLookupResponse> {
    return this.api.post<AgentLookupResponse>('/api/monitor/wazuh-agent-lookup', { agent_name: agentName });
  }

  getMapping(mode: string, objectId: string): Observable<MappingData> {
    return this.api.get<MappingData>('/api/monitor/mapping', { mode, object_id: objectId });
  }

  saveMapping(mode: string, objectId: string, ruleIds: string, keywords: string, agentName: string, agentId: string): Observable<any> {
    return this.api.post('/api/monitor/mapping', {
      mode, object_id: objectId, rule_ids: ruleIds,
      keywords, wazuh_agent_name: agentName, wazuh_agent_id: agentId,
    });
  }

  launch(body: LaunchRequest): Observable<{ job_id: string }> {
    return this.api.post<{ job_id: string }>('/api/monitor/launch', body);
  }

  getJobStatus(jobId: string): Observable<JobStatus> {
    return this.api.get<JobStatus>(`/api/monitor/jobs/${jobId}`);
  }

  suggestRules(mode: string, objectId: string): Observable<SuggestRulesResponse> {
    return this.api.get<SuggestRulesResponse>('/api/monitor/suggest-rules', { mode, object_id: objectId });
  }
}
