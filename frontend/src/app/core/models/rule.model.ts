export type TestabilityStatus =
  | 'pending'
  | 'automatable'
  | 'partially_automatable'
  | 'not_automatable';

export interface Rule {
  id: number;
  wazuh_rule_id: string;
  title: string;
  description: string | null;
  groups: string[];
  level: number | null;
  platform: string | null;
  mapped_technique: string | null;
  testability_status: TestabilityStatus;
  created_at: string;
}
