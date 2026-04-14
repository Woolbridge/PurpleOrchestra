export interface RuleKpi {
  rule_id: number;
  rule_title?: string;
  wazuh_rule_id?: string;
  total_runs: number;
  detected_runs: number;
  partial_runs: number;
  missed_runs: number;
  avg_detection_delay: number;
  noise_score: number;
}

export interface TechniqueKpi {
  technique_id: string;
  tactic: string;
  total_runs: number;
  successful_runs: number;
  partial_runs: number;
  missed_runs: number;
  avg_detection_delay: number;
}

export interface KpiOverview {
  total_runs: number;
  detected_runs: number;
  partial_runs: number;
  missed_runs: number;
  detection_rate: number;
  miss_rate: number;
  technique_coverage: number;
  recent_runs: Array<{
    id: number;
    status: string;
    mode: string;
    started_at: string;
  }>;
  weakest_rules: RuleKpi[];
}
