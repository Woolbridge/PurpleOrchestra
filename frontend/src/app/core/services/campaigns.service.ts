import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Campaign } from '../models/campaign.model';

@Injectable({ providedIn: 'root' })
export class CampaignsService {
  private api = inject(ApiService);

  getAll(): Observable<Campaign[]> {
    return this.api.get<Campaign[]>('/api/campaigns');
  }

  getById(id: number): Observable<Campaign> {
    return this.api.get<Campaign>(`/api/campaigns/${id}`);
  }

  create(campaign: Partial<Campaign>): Observable<Campaign> {
    return this.api.post<Campaign>('/api/campaigns', campaign);
  }

  launch(campaignId: number): Observable<Campaign> {
    return this.api.post<Campaign>(`/api/campaigns/${campaignId}/run`, {});
  }
}
