import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RunStatus } from '../../../core/models/run.model';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span [ngClass]="badgeClass" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium">
      {{ status }}
    </span>
  `
})
export class StatusBadgeComponent {
  @Input() status: RunStatus | string = '';

  get badgeClass(): string {
    const map: Record<string, string> = {
      'DETECTED': 'bg-green-900 text-green-300',
      'MISSED': 'bg-red-900 text-red-300',
      'PARTIAL': 'bg-amber-900 text-amber-300',
      'RUNNING': 'bg-blue-900 text-blue-300',
      'PENDING': 'bg-gray-700 text-gray-300',
      'EXECUTION_FAILED': 'bg-red-900 text-red-300',
      'ENV_NOT_COMPATIBLE': 'bg-orange-900 text-orange-300',
      'REJECTED_BY_SAFETY_FILTER': 'bg-yellow-900 text-yellow-300',
      'NOT_TESTABLE_AUTOMATICALLY': 'bg-gray-700 text-gray-400',
      // Campaign statuses
      'draft': 'bg-gray-700 text-gray-300',
      'running': 'bg-blue-900 text-blue-300',
      'completed': 'bg-green-900 text-green-300',
      'failed': 'bg-red-900 text-red-300',
    };
    return map[this.status] ?? 'bg-gray-700 text-gray-300';
  }
}
