import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { RunsService } from '../../../core/services/runs.service';
import { Run, RunStatus } from '../../../core/models/run.model';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-runs-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, StatusBadgeComponent],
  templateUrl: './runs-list.component.html'
})
export class RunsListComponent implements OnInit {
  private runsService = inject(RunsService);

  runs$!: Observable<Run[]>;
  filterStatus: RunStatus | '' = '';
  filterMode: 'scenario' | 'rule' | '' = '';

  ngOnInit(): void {
    this.refresh();
  }

  refresh(): void {
    this.runs$ = this.runsService.getAll().pipe(
      catchError(() => of([]))
    );
  }

  matchesFilter(run: Run): boolean {
    const matchStatus = !this.filterStatus || run.status === this.filterStatus;
    const matchMode = !this.filterMode || run.mode === this.filterMode;
    return matchStatus && matchMode;
  }

  getDuration(run: Run): string {
    if (!run.ended_at || !run.started_at) return '—';
    const diff = new Date(run.ended_at).getTime() - new Date(run.started_at).getTime();
    const secs = Math.floor(diff / 1000);
    if (secs < 60) return `${secs}s`;
    return `${Math.floor(secs / 60)}m ${secs % 60}s`;
  }
}
