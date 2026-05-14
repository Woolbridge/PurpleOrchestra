import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Observable, of } from 'rxjs';
import { catchError, finalize } from 'rxjs/operators';
import { RulesService } from '../../../core/services/rules.service';
import { Rule, TestabilityStatus } from '../../../core/models/rule.model';

@Component({
  selector: 'app-rules-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './rules-list.component.html'
})
export class RulesListComponent implements OnInit {
  private rulesService = inject(RulesService);

  rules$!: Observable<Rule[]>;
  searchTerm = '';
  filterStatus: TestabilityStatus | '' = '';
  importing = false;
  importResult: { inserted: number; updated: number; total: number } | null = null;
  importError = '';

  ngOnInit(): void {
    this.loadRules();
  }

  loadRules(): void {
    this.rules$ = this.rulesService.getAll().pipe(catchError(() => of([])));
  }

  importFromCsv(): void {
    this.importing = true;
    this.importResult = null;
    this.importError = '';
    this.rulesService.importFromCsv().pipe(
      catchError((err) => {
        this.importError = err?.error?.detail || 'Import failed — check server logs.';
        return of(null);
      }),
      finalize(() => this.importing = false)
    ).subscribe(result => {
      if (result) {
        this.importResult = result;
        this.loadRules();
      }
    });
  }

  getLevelBadgeColor(level: number | null): string {
    if (level == null) return 'bg-gray-700 text-gray-300';
    if (level >= 12) return 'bg-red-900 text-red-300';
    if (level >= 8) return 'bg-orange-900 text-orange-300';
    if (level >= 4) return 'bg-amber-900 text-amber-300';
    return 'bg-gray-700 text-gray-300';
  }

  getTestabilityBadge(status: TestabilityStatus): string {
    const map: Record<TestabilityStatus, string> = {
      pending: 'bg-gray-700 text-gray-300',
      automatable: 'bg-green-900 text-green-300',
      partially_automatable: 'bg-amber-900 text-amber-300',
      not_automatable: 'bg-red-900 text-red-300',
    };
    return map[status] ?? 'bg-gray-700 text-gray-400';
  }

  matchesFilter(rule: Rule): boolean {
    const term = this.searchTerm.toLowerCase();
    const matchSearch = !term ||
      rule.title.toLowerCase().includes(term) ||
      rule.wazuh_rule_id.includes(term) ||
      (rule.mapped_technique || '').toLowerCase().includes(term);
    const matchStatus = !this.filterStatus || rule.testability_status === this.filterStatus;
    return matchSearch && matchStatus;
  }
}
