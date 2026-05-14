import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { Target, TargetReadiness } from '../models/target.model';

interface TargetApiResponse {
  id: number;
  name: string;
  ip: string;
  platform: string;
  wazuh_agent_name: string | null;
  caldera_paw: string | null;
  revert_script?: string | null;
  features_json?: { features?: string[] } | string[] | Record<string, unknown> | null;
  is_active: boolean;
  last_seen: string | null;
  created_at: string;
}

@Injectable({ providedIn: 'root' })
export class TargetsService {
  private api = inject(ApiService);

  private extractFeatures(features: TargetApiResponse['features_json']): string[] {
    if (Array.isArray(features)) {
      return features.filter((item): item is string => typeof item === 'string');
    }
    if (features && Array.isArray((features as { features?: unknown }).features)) {
      return (features as { features: unknown[] }).features.filter(
        (item): item is string => typeof item === 'string'
      );
    }
    if (features && typeof features === 'object') {
      return Object.entries(features)
        .filter(([key, value]) => key !== 'features' && Boolean(value))
        .map(([key]) => key);
    }
    return [];
  }

  private fromApi(target: TargetApiResponse): Target {
    return {
      id: target.id,
      name: target.name,
      ip: target.ip,
      platform: target.platform,
      wazuh_agent_name: target.wazuh_agent_name,
      caldera_paw: target.caldera_paw,
      revert_script: target.revert_script ?? null,
      features: this.extractFeatures(target.features_json),
      is_active: target.is_active,
      last_seen: target.last_seen,
      created_at: target.created_at,
    };
  }

  private toApi(target: Partial<Target>): Record<string, unknown> {
    return {
      name: target.name,
      ip: target.ip,
      platform: target.platform,
      wazuh_agent_name: target.wazuh_agent_name,
      caldera_paw: target.caldera_paw,
      revert_script: target.revert_script ?? null,
      features_json: { features: target.features ?? [] },
      is_active: target.is_active,
    };
  }

  revertSnapshot(id: number): Observable<{ ok: boolean; output: string }> {
    return this.api.post(`/api/targets/${id}/revert`, {});
  }

  getAll(): Observable<Target[]> {
    return this.api.get<TargetApiResponse[]>('/api/targets').pipe(
      map(targets => targets.map(target => this.fromApi(target)))
    );
  }

  getById(id: number): Observable<Target> {
    return this.api.get<TargetApiResponse>(`/api/targets/${id}`).pipe(
      map(target => this.fromApi(target))
    );
  }

  create(target: Partial<Target>): Observable<Target> {
    return this.api.post<TargetApiResponse>('/api/targets', this.toApi(target)).pipe(
      map(created => this.fromApi(created))
    );
  }

  update(id: number, target: Partial<Target>): Observable<Target> {
    return this.api.put<TargetApiResponse>(`/api/targets/${id}`, this.toApi(target)).pipe(
      map(updated => this.fromApi(updated))
    );
  }

  getReadiness(): Observable<TargetReadiness[]> {
    return this.api.get<TargetReadiness[]>('/api/targets/readiness');
  }
}
