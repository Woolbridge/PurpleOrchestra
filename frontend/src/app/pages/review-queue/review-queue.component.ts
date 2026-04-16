import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AiService } from '../../core/services/ai.service';
import { GeneratedTest } from '../../core/models/generated-test.model';

@Component({
  selector: 'app-review-queue',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './review-queue.component.html'
})
export class ReviewQueueComponent implements OnInit {
  private aiService = inject(AiService);

  tests: GeneratedTest[] = [];
  loading = true;
  error = '';
  success = '';
  successRunId: number | null = null;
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
    this.successRunId = null;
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
    this.successRunId = null;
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

  approveAndRun(test: GeneratedTest): void {
    this.processingId = test.id;
    this.success = '';
    this.successRunId = null;
    this.error = '';
    this.aiService.approveAndRunTest(test.id).subscribe({
      next: (run) => {
        this.success = `Run #${run.id} finished with status ${run.status}.`;
        this.successRunId = run.id;
        this.tests = this.tests.filter(t => t.id !== test.id);
        this.processingId = null;
        this.rejectingId = null;
      },
      error: (e) => {
        this.error = e?.error?.detail || 'Failed to approve and run';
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
