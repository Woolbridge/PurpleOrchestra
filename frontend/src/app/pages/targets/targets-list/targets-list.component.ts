import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Observable, of, combineLatest } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { TargetsService } from '../../../core/services/targets.service';
import { Target, TargetReadiness } from '../../../core/models/target.model';

@Component({
  selector: 'app-targets-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './targets-list.component.html'
})
export class TargetsListComponent implements OnInit {
  private targetsService = inject(TargetsService);

  targets$!: Observable<Target[]>;
  readiness$!: Observable<TargetReadiness[]>;
  searchTerm = '';
  loading = true;
  error = '';
  revertingId: number | null = null;
  revertError: string | null = null;
  revertSuccess: string | null = null;

  ngOnInit(): void {
    this.targets$ = this.targetsService.getAll().pipe(
      catchError(() => {
        this.error = 'Failed to load targets';
        return of([]);
      })
    );
    this.readiness$ = this.targetsService.getReadiness().pipe(
      catchError(() => of([]))
    );
  }

  getPlatformBadge(platform: string): string {
    return platform === 'windows'
      ? 'bg-blue-900 text-blue-300'
      : 'bg-green-900 text-green-300';
  }

  getStatusBadge(isActive: boolean): string {
    return isActive
      ? 'bg-green-900 text-green-300'
      : 'bg-gray-700 text-gray-400';
  }

  getReadiness(readiness: TargetReadiness[], targetId: number): TargetReadiness | null {
    return readiness.find(r => r.target_id === targetId) ?? null;
  }

  getReadinessLabel(item: TargetReadiness | null): string {
    if (!item) return 'Pending';
    return `${Math.round(item.readiness_score * 100)}% ready`;
  }

  getReadinessClass(item: TargetReadiness | null): string {
    const score = item?.readiness_score ?? 0;
    if (score >= 0.8) return 'text-green-400';
    if (score >= 0.5) return 'text-amber-400';
    return 'text-red-400';
  }

  revertTarget(target: Target): void {
    if (this.revertingId) return;
    this.revertingId = target.id;
    this.revertError = null;
    this.revertSuccess = null;
    this.targetsService.revertSnapshot(target.id).subscribe({
      next: () => {
        this.revertSuccess = `${target.name} reverted to snapshot.`;
        this.revertingId = null;
        setTimeout(() => { this.revertSuccess = null; }, 5000);
      },
      error: (e) => {
        this.revertError = e?.error?.detail || `Revert failed for ${target.name}.`;
        this.revertingId = null;
      },
    });
  }
}
