import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { GeneratedTest } from '../models/generated-test.model';
import { Run } from '../models/run.model';

export interface AiDecideRequest {
  targets: Array<Record<string, unknown>>;
  scenarios: Array<Record<string, unknown>>;
  rules: Array<Record<string, unknown>>;
  kpis?: Record<string, unknown>;
  recent_runs?: Array<Record<string, unknown>>;
}

export interface AiDecideResponse {
  mode: 'scenario' | 'rule';
  scenario_id?: string | null;
  rule_id?: string | null;
  target_id?: string | null;
  reason: string;
}

export interface GenerateRuleTestRequest {
  rule_id?: number;
  target_id?: number;
  rule: Record<string, unknown>;
  target: Record<string, unknown>;
  constraints?: Record<string, unknown>;
}

export interface GenerateTempAbilityRequest {
  name: string;
  description: string;
  technique_id: string;
  command: string;
  platform?: string;
  executor?: string;
}

@Injectable({ providedIn: 'root' })
export class AiService {
  private api = inject(ApiService);

  decide(request: AiDecideRequest): Observable<AiDecideResponse> {
    return this.api.post<AiDecideResponse>('/api/ai/decide', request);
  }

  generateRuleTest(request: GenerateRuleTestRequest): Observable<GeneratedTest> {
    return this.api.post<GeneratedTest>('/api/ai/generate-rule-test', request);
  }

  generateTempAbility(request: GenerateTempAbilityRequest): Observable<unknown> {
    return this.api.post<unknown>('/api/ai/generate-temp-ability', request);
  }

  getPendingReviews(): Observable<GeneratedTest[]> {
    return this.api.get<GeneratedTest[]>('/api/generated-tests?status=pending');
  }

  approveTest(id: number): Observable<GeneratedTest> {
    return this.api.put<GeneratedTest>(`/api/generated-tests/${id}/approve`, {});
  }

  rejectTest(id: number, reason?: string): Observable<GeneratedTest> {
    return this.api.put<GeneratedTest>(`/api/generated-tests/${id}/reject`, { reason });
  }

  approveAndRunTest(id: number): Observable<Run> {
    return this.api.post<Run>(`/api/generated-tests/${id}/run`, {});
  }
}
