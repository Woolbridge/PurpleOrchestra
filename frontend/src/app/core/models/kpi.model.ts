export interface RuleKpi {
  rule_id: number;
  rule_title?: string | null;
  wazuh_rule_id?: string | null;
  total_runs: number;
  detected_runs: number;
  partial_runs: number;
  missed_runs: number;
  avg_detection_delay: number | null;
  noise_score: number | null;
  detection_rate?: number | null;
}

export interface TechniqueKpi {
  technique_id: string;
  tactic: string | null;
  total_runs: number;
  successful_runs: number;
  partial_runs: number;
  missed_runs: number;
  avg_detection_delay: number | null;
  detection_rate?: number | null;
}

export interface KpiOverview {
  total_runs: number;
  detected_runs: number;
  partial_runs: number;
  missed_runs: number;
  detection_rate: number;
  miss_rate: number;
  technique_coverage: number;
  rules_tested?: number;
  rules_total?: number;
  techniques_tested?: number;
  techniques_total?: number;
  health_status?: string;
  recent_runs: Array<{
    id: number;
    status: string;
    mode: string;
    started_at: string | null;
  }>;
  weakest_rules: RuleKpi[];
}
