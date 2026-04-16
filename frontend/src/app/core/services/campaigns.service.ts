import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { Campaign, CampaignLaunchResponse } from '../models/campaign.model';

interface CampaignApiResponse {
  id: number;
  name: string;
  description: string | null;
  campaign_json?: { steps?: Array<{ mode?: string; scenario_id?: number; rule_id?: number; target_id: number }> } | null;
  created_at: string;
  updated_at?: string | null;
}

@Injectable({ providedIn: 'root' })
export class CampaignsService {
  private api = inject(ApiService);

  private fromApi(campaign: CampaignApiResponse): Campaign {
    const items = campaign.campaign_json?.steps ?? [];
    return {
      id: campaign.id,
      name: campaign.name,
      description: campaign.description,
      items: items.map(item => ({
        mode: item.mode === 'rule' ? 'rule' : 'scenario',
        scenario_id: item.scenario_id,
        rule_id: item.rule_id,
        target_id: item.target_id,
      })),
      status: 'draft',
      created_at: campaign.created_at,
      updated_at: campaign.updated_at ?? null,
      started_at: null,
      ended_at: null,
    };
  }

  getAll(): Observable<Campaign[]> {
    return this.api.get<CampaignApiResponse[]>('/api/campaigns').pipe(
      map(campaigns => campaigns.map(campaign => this.fromApi(campaign)))
    );
  }

  getById(id: number): Observable<Campaign> {
    return this.api.get<CampaignApiResponse>(`/api/campaigns/${id}`).pipe(
      map(campaign => this.fromApi(campaign))
    );
  }

  create(campaign: Partial<Campaign>): Observable<Campaign> {
    const steps = (campaign.items ?? []).map(item => ({
      mode: item.rule_id ? 'rule' : 'scenario',
      scenario_id: item.scenario_id,
      rule_id: item.rule_id,
      target_id: item.target_id,
    }));
    return this.api.post<CampaignApiResponse>('/api/campaigns', {
      name: campaign.name,
      description: campaign.description,
      steps,
    }).pipe(
      map(created => this.fromApi(created))
    );
  }

  launch(campaignId: number): Observable<CampaignLaunchResponse> {
    return this.api.post<CampaignLaunchResponse>(`/api/campaigns/${campaignId}/run`, {});
  }
}
