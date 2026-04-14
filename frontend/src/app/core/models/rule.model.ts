export type TestabilityStatus = 'automatable' | 'requires_specific_environment' | 'not_recommended' | 'unknown';

export interface Rule {
  id: number;
  wazuh_rule_id: string;
  title: string;
  description: string;
  groups: string[];
  level: number;
  platform: string;
  mapped_technique: string;
  testability_status: TestabilityStatus;
  created_at: string;
}
