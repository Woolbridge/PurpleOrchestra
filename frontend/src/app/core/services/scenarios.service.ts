import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Scenario } from '../models/scenario.model';

@Injectable({ providedIn: 'root' })
export class ScenariosService {
  private api = inject(ApiService);

  getAll(): Observable<Scenario[]> {
    return this.api.get<Scenario[]>('/api/scenarios');
  }

  getById(id: number): Observable<Scenario> {
    return this.api.get<Scenario>(`/api/scenarios/${id}`);
  }

  create(scenario: Partial<Scenario>): Observable<Scenario> {
    return this.api.post<Scenario>('/api/scenarios', scenario);
  }

  update(id: number, scenario: Partial<Scenario>): Observable<Scenario> {
    return this.api.put<Scenario>(`/api/scenarios/${id}`, scenario);
  }
}
