import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Rule } from '../models/rule.model';

@Injectable({ providedIn: 'root' })
export class RulesService {
  private api = inject(ApiService);

  getAll(): Observable<Rule[]> {
    return this.api.get<Rule[]>('/api/rules');
  }

  getById(id: number): Observable<Rule> {
    return this.api.get<Rule>(`/api/rules/${id}`);
  }

  create(rule: Partial<Rule>): Observable<Rule> {
    return this.api.post<Rule>('/api/rules', rule);
  }

  update(id: number, rule: Partial<Rule>): Observable<Rule> {
    return this.api.put<Rule>(`/api/rules/${id}`, rule);
  }
}
