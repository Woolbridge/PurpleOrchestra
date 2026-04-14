export interface CampaignItem {
  scenario_id?: number;
  rule_id?: number;
  target_id: number;
}

export interface Campaign {
  id: number;
  name: string;
  description: string;
  items: CampaignItem[];
  status: 'draft' | 'running' | 'completed' | 'failed';
  created_at: string;
  started_at: string | null;
  ended_at: string | null;
}
