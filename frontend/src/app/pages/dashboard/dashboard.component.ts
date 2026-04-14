import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { KpisService } from '../../core/services/kpis.service';
import { RunsService } from '../../core/services/runs.service';
import { KpiOverview, RuleKpi } from '../../core/models/kpi.model';
import { Run } from '../../core/models/run.model';
import { KpiCardComponent } from '../../shared/components/kpi-card/kpi-card.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, KpiCardComponent, StatusBadgeComponent],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit {
  private kpisService = inject(KpisService);
  private runsService = inject(RunsService);

  overview$!: Observable<KpiOverview | null>;
  recentRuns$!: Observable<Run[]>;

  ngOnInit(): void {
    this.overview$ = this.kpisService.getOverview().pipe(
      catchError(() => of(null))
    );
    this.recentRuns$ = this.runsService.getAll().pipe(
      catchError(() => of([]))
    );
  }

  getDetectionRate(overview: KpiOverview): number {
    if (!overview.total_runs) return 0;
    return (overview.detected_runs / overview.total_runs) * 100;
  }

  getMissRate(overview: KpiOverview): number {
    if (!overview.total_runs) return 0;
    return (overview.missed_runs / overview.total_runs) * 100;
  }

  getRuleDetectionRate(rule: RuleKpi): number {
    if (!rule.total_runs) return 0;
    return (rule.detected_runs / rule.total_runs) * 100;
  }

  getRuleBarColor(rate: number): string {
    if (rate >= 80) return 'bg-green-500';
    if (rate >= 50) return 'bg-amber-500';
    return 'bg-red-500';
  }
}
