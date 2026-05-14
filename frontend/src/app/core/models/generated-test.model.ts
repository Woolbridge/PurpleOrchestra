export type SafetyReviewStatus = 'pending' | 'approved' | 'rejected';

export interface GeneratedTest {
  id: number;
  rule_id: number;
  target_id: number;
  generated_command: string;
  safety_notes: string;
  safety_review_status: SafetyReviewStatus;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  rule_title?: string | null;
  wazuh_rule_id?: string | null;
  target_name?: string | null;
}
