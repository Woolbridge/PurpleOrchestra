// ── Run ───────────────────────────────────────────────────────────────────────
export type RunStatus =
  | 'PENDING' | 'RUNNING' | 'DETECTED' | 'PARTIAL' | 'MISSED'
  | 'EXECUTION_FAILED' | 'ENV_NOT_COMPATIBLE'
  | 'REJECTED_BY_SAFETY_FILTER' | 'NOT_TESTABLE_AUTOMATICALLY';

export interface Run {
  id: number;
  run_uuid: string;
  mode: 'scenario' | 'rule';
  scenario_id: number | null;
  rule_id: number | null;
  wazuh_rule_id: string | null;
  target_id: number;
  started_at: string;
  ended_at: string | null;
  status: RunStatus;
  detection_delay_seconds: number | null;
  execution_log: string | null;
  notes: string | null;
}

export interface ObservedAlert {
  id: number;
  run_id: number;
  wazuh_rule_id: string | null;
  rule_level: number | null;
  rule_groups_json: string[] | null;
  alert_timestamp: string | null;
  raw_json: Record<string, unknown> | null;
}

// ── Rule ──────────────────────────────────────────────────────────────────────
export type TestabilityStatus = 'pending' | 'automatable' | 'partially_automatable' | 'not_automatable';

export interface Rule {
  id: number;
  wazuh_rule_id: string;
  title: string;
  description: string | null;
  groups_json: string[] | null;
  level: number | null;
  platform: string | null;
  mapped_technique: string | null;
  testability_status: TestabilityStatus;
  created_at: string;
}

// ── Target ────────────────────────────────────────────────────────────────────
export interface Target {
  id: number;
  name: string;
  ip: string;
  platform: string;
  wazuh_agent_name: string | null;
  caldera_paw: string | null;
  features_json: Record<string, unknown> | null;
  is_active: boolean;
  last_seen: string | null;
  created_at: string;
}

// ── Campaign ──────────────────────────────────────────────────────────────────
export interface CampaignItem {
  rule_id: number | null;
  target_id: number;
}

export interface Campaign {
  id: number;
  name: string;
  description: string | null;
  status: string;
  items: CampaignItem[];
  created_at: string;
}

// ── KPIs ──────────────────────────────────────────────────────────────────────
export interface KPIOverview {
  total_runs: number;
  detected_runs: number;
  partial_runs: number;
  missed_runs: number;
  detection_rate: number;
  miss_rate: number;
  technique_coverage: number;
  rules_tested: number;
  rules_total: number;
  techniques_tested: number;
  techniques_total: number;
  health_status: 'Green' | 'Amber' | 'Red';
  campaign_summaries: Array<{ id: number; name: string; created_at: string }>;
  recent_runs: Array<{ id: number; status: string; mode: string; started_at: string }>;
  weakest_rules: RuleKPI[];
}

export interface RuleKPI {
  id: number;
  rule_id: number;
  rule_title: string | null;
  wazuh_rule_id: string | null;
  total_runs: number;
  detected_runs: number;
  partial_runs: number;
  missed_runs: number;
  avg_detection_delay: number | null;
  noise_score: number | null;
  detection_rate: number | null;
  updated_at: string | null;
}

export interface TechniqueKPI {
  id: number;
  technique_id: string;
  tactic: string | null;
  total_runs: number;
  successful_runs: number;
  partial_runs: number;
  missed_runs: number;
  avg_detection_delay: number | null;
  detection_rate: number | null;
  updated_at: string | null;
}

// ── Review Queue ──────────────────────────────────────────────────────────────
export interface GeneratedTest {
  id: number;
  rule_id: number;
  target_id: number;
  rule_title?: string;
  target_name?: string;
  generation_prompt: string;
  generated_payload_json: Record<string, unknown>;
  safety_review_status: 'pending' | 'approved' | 'rejected';
  safety_review_reason: string | null;
  generator_model: string | null;
  created_at: string;
}

// ── Orchestrator ──────────────────────────────────────────────────────────────
export interface OrchestratorMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

export interface OrchestratorSession {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  message_count: number;
  messages: OrchestratorMessage[];
}

export interface OrchestratorSettings {
  provider: string;
  model: string;
  has_api_key: boolean;
  masked_api_key: string;
  available_providers: Array<{ value: string; label: string }>;
  available_models: Record<string, Array<{ value: string; label: string }>>;
}

// ── Monitor ───────────────────────────────────────────────────────────────────
export interface MonitorSettings {
  caldera_url: string;
  wazuh_url: string;
  index_pattern: string;
  defaults: Record<string, string | number>;
  lab_snapshot: {
    enabled: boolean;
    configured: boolean;
    vm_name: string;
    snapshot_name: string;
  };
}

export interface CalderaAgent {
  paw: string;
  host: string;
  platform: string;
  group: string;
  trusted: boolean;
  last_seen?: string;
}

export interface CalderaAbility {
  ability_id: string;
  name: string;
  tactic: string;
  technique_id: string;
  description?: string;
  executors?: Array<{ platform: string; name: string }>;
}

export interface JobSnapshot {
  job_id: string;
  status: 'running' | 'completed' | 'error';
  mode: string;
  title: string;
  started_at: string;
  ended_at?: string;
  logs: string[];
  alerts: ObservedAlert[];
  export_name?: string;
}
