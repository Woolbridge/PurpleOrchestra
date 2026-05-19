import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { RunsService } from '../../../core/services/runs.service';
import { Run } from '../../../core/models/run.model';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-run-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, StatusBadgeComponent],
  templateUrl: './run-detail.component.html'
})
export class RunDetailComponent implements OnInit {
  private runsService = inject(RunsService);
  private route = inject(ActivatedRoute);

  run$!: Observable<Run | null>;
  downloading = false;

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.run$ = this.runsService.getById(id).pipe(
      catchError(() => of(null))
    );
  }

  getDuration(run: Run): string {
    if (!run.ended_at || !run.started_at) return 'In progress...';
    const diff = new Date(run.ended_at).getTime() - new Date(run.started_at).getTime();
    const secs = Math.floor(diff / 1000);
    if (secs < 60) return `${secs} seconds`;
    return `${Math.floor(secs / 60)}m ${secs % 60}s`;
  }

  getLogLines(run: Run): string[] {
    if (!run.execution_log) return [];
    return run.execution_log.split('\n');
  }

  downloadReport(run: Run): void {
    this.downloading = true;
    this.runsService.generateReport(run.id).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `run_${run.id}_report.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        this.downloading = false;
      },
      error: () => { this.downloading = false; }
    });
  }
}
