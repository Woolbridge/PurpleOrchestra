export interface Target {
  id: number;
  name: string;
  ip: string;
  platform: 'windows' | 'linux' | 'macos' | string;
  wazuh_agent_name: string | null;
  caldera_paw: string | null;
  revert_script: string | null;
  features: string[];
  is_active: boolean;
  last_seen: string | null;
  created_at: string;
}

export interface TargetReadiness {
  target_id: number;
  name: string;
  wazuh_reachable: boolean;
  caldera_registered: boolean;
  ssh_reachable: boolean;
  readiness_score: number;
  issues: string[];
}
