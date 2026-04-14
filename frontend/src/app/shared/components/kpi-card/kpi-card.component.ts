import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-kpi-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-gray-800 rounded-lg border border-gray-700 p-5 flex flex-col gap-2">
      <div class="flex items-center justify-between">
        <span class="text-gray-400 text-sm font-medium">{{ label }}</span>
        <span class="material-icons text-gray-500 text-xl">{{ icon }}</span>
      </div>
      <div class="flex items-end gap-2">
        <span [ngClass]="valueColorClass" class="text-3xl font-bold">
          {{ displayValue }}
        </span>
        <span *ngIf="suffix" class="text-gray-400 text-sm mb-1">{{ suffix }}</span>
      </div>
      <div *ngIf="subtitle" class="text-gray-500 text-xs">{{ subtitle }}</div>
    </div>
  `
})
export class KpiCardComponent {
  @Input() label = '';
  @Input() value: number | string = 0;
  @Input() suffix = '';
  @Input() icon = 'analytics';
  @Input() subtitle = '';
  @Input() threshold = false; // if true, apply color threshold based on percentage

  get displayValue(): string {
    if (typeof this.value === 'number' && this.suffix === '%') {
      return this.value.toFixed(1);
    }
    return String(this.value);
  }

  get valueColorClass(): string {
    if (!this.threshold || typeof this.value !== 'number') {
      return 'text-white';
    }
    if (this.value >= 80) return 'text-green-400';
    if (this.value >= 50) return 'text-amber-400';
    return 'text-red-400';
  }
}
