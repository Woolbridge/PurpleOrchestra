import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { Observable, of, combineLatest } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { RulesService } from '../../../core/services/rules.service';
import { KpisService } from '../../../core/services/kpis.service';
import { TargetsService } from '../../../core/services/targets.service';
import { RunsService } from '../../../core/services/runs.service';
import { Rule } from '../../../core/models/rule.model';
import { RuleKpi } from '../../../core/models/kpi.model';
import { Target } from '../../../core/models/target.model';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-rule-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './rule-detail.component.html'
})
export class RuleDetailComponent implements OnInit {
  private rulesService = inject(RulesService);
  private kpisService = inject(KpisService);
  private targetsService = inject(TargetsService);
  private runsService = inject(RunsService);
  private route = inject(ActivatedRoute);

  rule$!: Observable<Rule | null>;
  kpi$!: Observable<RuleKpi | null>;
  targets$!: Observable<Target[]>;
  selectedTargetId: number | null = null;
  launching = false;
  launchResult = '';
  launchError = '';
  ruleId = 0;

  ngOnInit(): void {
    this.ruleId = Number(this.route.snapshot.paramMap.get('id'));

    this.rule$ = this.rulesService.getById(this.ruleId).pipe(
      catchError(() => of(null))
    );

    this.kpi$ = this.kpisService.getRuleKpis().pipe(
      map(kpis => kpis.find(k => k.rule_id === this.ruleId) ?? null),
      catchError(() => of(null))
    );

    this.targets$ = this.targetsService.getAll().pipe(
      catchError(() => of([]))
    );
  }

  launchRun(): void {
    if (!this.selectedTargetId) return;
    this.launching = true;
    this.launchError = '';
    this.launchResult = '';
    this.runsService.runRule(this.ruleId, this.selectedTargetId).subscribe({
      next: (run) => {
        this.launchResult = `Run #${run.id} started (${run.status})`;
        this.launching = false;
      },
      error: (e) => {
        this.launchError = e?.error?.detail || 'Failed to launch run';
        this.launching = false;
      }
    });
  }

  getDetectionRate(kpi: RuleKpi): number {
    if (!kpi.total_runs) return 0;
    return (kpi.detected_runs / kpi.total_runs) * 100;
  }

  getLevelBadgeColor(level: number): string {
    if (level >= 12) return 'bg-red-900 text-red-300';
    if (level >= 8) return 'bg-orange-900 text-orange-300';
    if (level >= 4) return 'bg-amber-900 text-amber-300';
    return 'bg-gray-700 text-gray-300';
  }

  getTestabilityBadge(status: string): string {
    const map: Record<string, string> = {
      automatable: 'bg-green-900 text-green-300',
      requires_specific_environment: 'bg-amber-900 text-amber-300',
      not_recommended: 'bg-red-900 text-red-300',
      unknown: 'bg-gray-700 text-gray-400',
    };
    return map[status] ?? 'bg-gray-700 text-gray-400';
  }
}
