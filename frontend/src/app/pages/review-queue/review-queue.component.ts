import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { AiService } from '../../core/services/ai.service';
import { RulesService } from '../../core/services/rules.service';
import { TargetsService } from '../../core/services/targets.service';
import { GeneratedTest } from '../../core/models/generated-test.model';

@Component({
  selector: 'app-review-queue',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './review-queue.component.html'
})
export class ReviewQueueComponent implements OnInit {
  private aiService = inject(AiService);
  private rulesService = inject(RulesService);
  private targetsService = inject(TargetsService);

  tests: GeneratedTest[] = [];
  loading = true;
  error = '';
  success = '';
  processingId: number | null = null;
  rejectReason = '';
  rejectingId: number | null = null;

  ngOnInit(): void {
    this.loadTests();
  }

  loadTests(): void {
    this.loading = true;
    this.aiService.getPendingReviews().pipe(
      catchError(() => {
        this.error = 'Failed to load pending reviews';
        return of([]);
      })
    ).subscribe(tests => {
      this.tests = tests;
      this.loading = false;
    });
  }

  approve(test: GeneratedTest): void {
    this.processingId = test.id;
    this.success = '';
    this.error = '';
    this.aiService.approveTest(test.id).subscribe({
      next: () => {
        this.success = `Test #${test.id} approved!`;
        this.tests = this.tests.filter(t => t.id !== test.id);
        this.processingId = null;
      },
      error: (e) => {
        this.error = e?.error?.detail || 'Failed to approve';
        this.processingId = null;
      }
    });
  }

  startReject(id: number): void {
    this.rejectingId = id;
    this.rejectReason = '';
  }

  cancelReject(): void {
    this.rejectingId = null;
    this.rejectReason = '';
  }

  confirmReject(test: GeneratedTest): void {
    this.processingId = test.id;
    this.success = '';
    this.error = '';
    this.aiService.rejectTest(test.id, this.rejectReason).subscribe({
      next: () => {
        this.success = `Test #${test.id} rejected.`;
        this.tests = this.tests.filter(t => t.id !== test.id);
        this.processingId = null;
        this.rejectingId = null;
      },
      error: (e) => {
        this.error = e?.error?.detail || 'Failed to reject';
        this.processingId = null;
      }
    });
  }

  getSafetyClass(notes: string): string {
    if (!notes) return 'text-gray-400';
    const lower = notes.toLowerCase();
    if (lower.includes('high') || lower.includes('danger') || lower.includes('critical')) return 'text-red-400';
    if (lower.includes('medium') || lower.includes('moderate')) return 'text-amber-400';
    return 'text-green-400';
  }
}
