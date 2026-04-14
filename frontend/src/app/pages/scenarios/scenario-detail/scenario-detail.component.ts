import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, JsonPipe } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ScenariosService } from '../../../core/services/scenarios.service';
import { TargetsService } from '../../../core/services/targets.service';
import { RunsService } from '../../../core/services/runs.service';
import { Scenario } from '../../../core/models/scenario.model';
import { Target } from '../../../core/models/target.model';

@Component({
  selector: 'app-scenario-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, JsonPipe, FormsModule],
  templateUrl: './scenario-detail.component.html'
})
export class ScenarioDetailComponent implements OnInit {
  private scenariosService = inject(ScenariosService);
  private targetsService = inject(TargetsService);
  private runsService = inject(RunsService);
  private route = inject(ActivatedRoute);

  scenario$!: Observable<Scenario | null>;
  targets$!: Observable<Target[]>;
  selectedTargetId: number | null = null;
  launching = false;
  launchResult = '';
  launchError = '';

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.scenario$ = this.scenariosService.getById(id).pipe(
      catchError(() => of(null))
    );
    this.targets$ = this.targetsService.getAll().pipe(
      catchError(() => of([]))
    );
  }

  launchRun(scenarioId: number): void {
    if (!this.selectedTargetId) return;
    this.launching = true;
    this.launchError = '';
    this.launchResult = '';
    this.runsService.runScenario(scenarioId, this.selectedTargetId).subscribe({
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

  getExecutorBadge(type: string): string {
    const map: Record<string, string> = {
      caldera: 'bg-purple-900 text-purple-300',
      kali: 'bg-red-900 text-red-300',
      script: 'bg-cyan-900 text-cyan-300',
    };
    return map[type] ?? 'bg-gray-700 text-gray-300';
  }
}
