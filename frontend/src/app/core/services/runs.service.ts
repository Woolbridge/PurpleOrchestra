import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Run } from '../models/run.model';

@Injectable({ providedIn: 'root' })
export class RunsService {
  private api = inject(ApiService);

  getAll(): Observable<Run[]> {
    return this.api.get<Run[]>('/api/runs');
  }

  getById(id: number): Observable<Run> {
    return this.api.get<Run>(`/api/runs/${id}`);
  }

  runScenario(scenarioId: number, targetId: number): Observable<Run> {
    return this.api.post<Run>(`/api/runs/scenario/${scenarioId}/target/${targetId}`, {});
  }

  runRule(ruleId: number, targetId: number): Observable<Run> {
    return this.api.post<Run>(`/api/runs/rule/${ruleId}/target/${targetId}`, {});
  }

  generateReport(id: number): Observable<Blob> {
    return this.api.getBlob(`/api/runs/${id}/report`);
  }
}
