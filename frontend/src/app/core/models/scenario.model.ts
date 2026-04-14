export interface Scenario {
  id: number;
  scenario_code: string;
  name: string;
  description: string;
  technique_id: string;
  tactic: string;
  platform: string;
  executor_type: 'caldera' | 'kali' | 'script';
  requirements: Record<string, unknown>;
  execution_payload: Record<string, unknown>;
  expected_detection: Record<string, unknown>;
  validation: Record<string, unknown>;
  enabled: boolean;
}
