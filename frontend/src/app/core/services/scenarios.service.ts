import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { Scenario } from '../models/scenario.model';

interface ScenarioApiResponse {
  id: number;
  scenario_code: string;
  name: string;
  description: string | null;
  technique_id: string | null;
  tactic: string | null;
  platform: string | null;
  executor_type: Scenario['executor_type'];
  requirements_json?: Record<string, unknown> | null;
  execution_payload_json?: Record<string, unknown> | null;
  expected_detection_json?: Record<string, unknown> | null;
  validation_json?: Record<string, unknown> | null;
  enabled: boolean;
}

@Injectable({ providedIn: 'root' })
export class ScenariosService {
  private api = inject(ApiService);

  private fromApi(scenario: ScenarioApiResponse): Scenario {
    return {
      id: scenario.id,
      scenario_code: scenario.scenario_code,
      name: scenario.name,
      description: scenario.description,
      technique_id: scenario.technique_id,
      tactic: scenario.tactic,
      platform: scenario.platform,
      executor_type: scenario.executor_type,
      requirements: scenario.requirements_json ?? {},
      execution_payload: scenario.execution_payload_json ?? {},
      expected_detection: scenario.expected_detection_json ?? {},
      validation: scenario.validation_json ?? {},
      enabled: scenario.enabled,
    };
  }

  private toApi(scenario: Partial<Scenario>): Record<string, unknown> {
    return {
      scenario_code: scenario.scenario_code,
      name: scenario.name,
      description: scenario.description,
      technique_id: scenario.technique_id,
      tactic: scenario.tactic,
      platform: scenario.platform,
      executor_type: scenario.executor_type,
      requirements_json: scenario.requirements ?? {},
      execution_payload_json: scenario.execution_payload ?? {},
      expected_detection_json: scenario.expected_detection ?? {},
      validation_json: scenario.validation ?? {},
      enabled: scenario.enabled,
    };
  }

  getAll(): Observable<Scenario[]> {
    return this.api.get<ScenarioApiResponse[]>('/api/scenarios').pipe(
      map(scenarios => scenarios.map(scenario => this.fromApi(scenario)))
    );
  }

  getById(id: number): Observable<Scenario> {
    return this.api.get<ScenarioApiResponse>(`/api/scenarios/${id}`).pipe(
      map(scenario => this.fromApi(scenario))
    );
  }

  create(scenario: Partial<Scenario>): Observable<Scenario> {
    return this.api.post<ScenarioApiResponse>('/api/scenarios', this.toApi(scenario)).pipe(
      map(created => this.fromApi(created))
    );
  }

  update(id: number, scenario: Partial<Scenario>): Observable<Scenario> {
    return this.api.put<ScenarioApiResponse>(`/api/scenarios/${id}`, this.toApi(scenario)).pipe(
      map(updated => this.fromApi(updated))
    );
  }
}
