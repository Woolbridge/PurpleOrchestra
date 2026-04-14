import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Target, TargetReadiness } from '../models/target.model';

@Injectable({ providedIn: 'root' })
export class TargetsService {
  private api = inject(ApiService);

  getAll(): Observable<Target[]> {
    return this.api.get<Target[]>('/api/targets');
  }

  getById(id: number): Observable<Target> {
    return this.api.get<Target>(`/api/targets/${id}`);
  }

  create(target: Partial<Target>): Observable<Target> {
    return this.api.post<Target>('/api/targets', target);
  }

  update(id: number, target: Partial<Target>): Observable<Target> {
    return this.api.put<Target>(`/api/targets/${id}`, target);
  }

  getReadiness(): Observable<TargetReadiness[]> {
    return this.api.get<TargetReadiness[]>('/api/targets/readiness');
  }
}
