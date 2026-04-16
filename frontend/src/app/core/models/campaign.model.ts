export interface CampaignItem {
  mode?: 'scenario' | 'rule';
  scenario_id?: number;
  rule_id?: number;
  target_id: number;
}

export interface Campaign {
  id: number;
  name: string;
  description: string | null;
  items: CampaignItem[];
  status: 'draft' | 'running' | 'completed' | 'failed';
  created_at: string;
  updated_at?: string | null;
  started_at: string | null;
  ended_at: string | null;
}

export interface CampaignLaunchResponse {
  campaign_id: number;
  run_ids: string[];
  message: string;
}
