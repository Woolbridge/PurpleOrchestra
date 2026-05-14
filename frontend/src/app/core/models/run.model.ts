export type RunStatus =
  | 'PENDING'
  | 'RUNNING'
  | 'DETECTED'
  | 'PARTIAL'
  | 'MISSED'
  | 'EXECUTION_FAILED'
  | 'ENV_NOT_COMPATIBLE'
  | 'REJECTED_BY_SAFETY_FILTER'
  | 'NOT_TESTABLE_AUTOMATICALLY';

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
  rule_id: string;
  description: string;
  level: number;
  timestamp: string;
  raw_event: Record<string, unknown>;
}
