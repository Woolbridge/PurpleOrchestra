import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { KpiOverview, RuleKpi, TechniqueKpi } from '../models/kpi.model';

@Injectable({ providedIn: 'root' })
export class KpisService {
  private api = inject(ApiService);

  getOverview(): Observable<KpiOverview> {
    return this.api.get<KpiOverview>('/api/kpis/overview');
  }

  getRuleKpis(): Observable<RuleKpi[]> {
    return this.api.get<RuleKpi[]>('/api/kpis/rules');
  }

  getTechniqueKpis(): Observable<TechniqueKpi[]> {
    return this.api.get<TechniqueKpi[]>('/api/kpis/techniques');
  }
}
