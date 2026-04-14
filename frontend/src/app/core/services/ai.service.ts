import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { GeneratedTest } from '../models/generated-test.model';

export interface AiDecideRequest {
  rule_id: number;
  target_id: number;
  context?: Record<string, unknown>;
}

export interface AiDecideResponse {
  decision: string;
  reasoning: string;
  suggested_scenario_id?: number;
}

export interface GenerateRuleTestRequest {
  rule_id: number;
  target_id: number;
}

export interface GenerateTempAbilityRequest {
  technique_id: string;
  platform: string;
  description: string;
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
}
