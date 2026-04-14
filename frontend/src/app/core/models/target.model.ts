export interface Target {
  id: number;
  name: string;
  ip: string;
  platform: 'windows' | 'linux';
  wazuh_agent_name: string;
  caldera_paw: string;
  features: string[];
  is_active: boolean;
  last_seen: string;
  created_at: string;
}

export interface TargetReadiness {
  target_id: number;
  target_name: string;
  compatible_scenarios: number;
  total_scenarios: number;
}
