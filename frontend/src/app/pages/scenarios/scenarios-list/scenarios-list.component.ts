import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Observable, of, BehaviorSubject, combineLatest } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ScenariosService } from '../../../core/services/scenarios.service';
import { Scenario } from '../../../core/models/scenario.model';

@Component({
  selector: 'app-scenarios-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './scenarios-list.component.html'
})
export class ScenariosListComponent implements OnInit {
  private scenariosService = inject(ScenariosService);

  scenarios$!: Observable<Scenario[]>;
  searchTerm = '';
  filterTactic = '';
  filterPlatform = '';
  tactics: string[] = [];
  platforms: string[] = [];

  ngOnInit(): void {
    this.scenarios$ = this.scenariosService.getAll().pipe(
      catchError(() => of([])),
      map(scenarios => {
        this.tactics = [...new Set(scenarios.map(s => s.tactic).filter((value): value is string => Boolean(value)))];
        this.platforms = [...new Set(scenarios.map(s => s.platform).filter((value): value is string => Boolean(value)))];
        return scenarios;
      })
    );
  }

  getExecutorBadge(type: string): string {
    const map: Record<string, string> = {
      caldera: 'bg-purple-900 text-purple-300',
      kali: 'bg-red-900 text-red-300',
      script: 'bg-cyan-900 text-cyan-300',
    };
    return map[type] ?? 'bg-gray-700 text-gray-300';
  }

  getTacticBadge(tactic: string | null): string {
    return 'bg-blue-900 text-blue-300';
  }

  matchesFilter(s: Scenario): boolean {
    const term = this.searchTerm.toLowerCase();
    const techniqueId = (s.technique_id || '').toLowerCase();
    const scenarioCode = (s.scenario_code || '').toLowerCase();
    const matchSearch = !term ||
      s.name.toLowerCase().includes(term) ||
      techniqueId.includes(term) ||
      scenarioCode.includes(term);
    const matchTactic = !this.filterTactic || s.tactic === this.filterTactic;
    const matchPlatform = !this.filterPlatform || s.platform === this.filterPlatform;
    return matchSearch && matchTactic && matchPlatform;
  }
}
