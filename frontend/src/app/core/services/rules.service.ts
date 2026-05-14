import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { Rule } from '../models/rule.model';

interface RuleApiResponse {
  id: number;
  wazuh_rule_id: string;
  title: string;
  description: string | null;
  groups_json?: string[] | null;
  level: number | null;
  platform: string | null;
  mapped_technique: string | null;
  testability_status: Rule['testability_status'];
  created_at: string;
}

@Injectable({ providedIn: 'root' })
export class RulesService {
  private api = inject(ApiService);

  private fromApi(rule: RuleApiResponse): Rule {
    return {
      id: rule.id,
      wazuh_rule_id: rule.wazuh_rule_id,
      title: rule.title,
      description: rule.description,
      groups: rule.groups_json ?? [],
      level: rule.level,
      platform: rule.platform,
      mapped_technique: rule.mapped_technique,
      testability_status: rule.testability_status,
      created_at: rule.created_at,
    };
  }

  private toApi(rule: Partial<Rule>): Record<string, unknown> {
    return {
      wazuh_rule_id: rule.wazuh_rule_id,
      title: rule.title,
      description: rule.description,
      groups_json: rule.groups ?? [],
      level: rule.level,
      platform: rule.platform,
      mapped_technique: rule.mapped_technique,
      testability_status: rule.testability_status,
    };
  }

  getAll(): Observable<Rule[]> {
    return this.api.get<RuleApiResponse[]>('/api/rules').pipe(
      map(rules => rules.map(rule => this.fromApi(rule)))
    );
  }

  getById(wazuhRuleId: string): Observable<Rule> {
    return this.api.get<RuleApiResponse>(`/api/rules/${wazuhRuleId}`).pipe(
      map(rule => this.fromApi(rule))
    );
  }

  create(rule: Partial<Rule>): Observable<Rule> {
    return this.api.post<RuleApiResponse>('/api/rules', this.toApi(rule)).pipe(
      map(created => this.fromApi(created))
    );
  }

  update(wazuhRuleId: string, rule: Partial<Rule>): Observable<Rule> {
    return this.api.put<RuleApiResponse>(`/api/rules/${wazuhRuleId}`, this.toApi(rule)).pipe(
      map(updated => this.fromApi(updated))
    );
  }

  importFromCsv(): Observable<{ inserted: number; updated: number; total: number }> {
    return this.api.post('/api/rules/csv/import', {});
  }
}
