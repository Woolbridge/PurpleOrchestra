import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { KpisService } from '../../core/services/kpis.service';
import { TechniqueKpi } from '../../core/models/kpi.model';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

export interface CoverageCell {
  techniqueId: string;
  tactic: string;
  rate: number | null; // null = untested
  totalRuns: number;
}

const ATT_CK_TACTICS = [
  'initial-access',
  'execution',
  'persistence',
  'privilege-escalation',
  'defense-evasion',
  'credential-access',
  'discovery',
  'lateral-movement',
  'collection',
  'exfiltration',
  'command-and-control',
  'impact'
];

const TACTIC_LABELS: Record<string, string> = {
  'initial-access': 'Initial Access',
  'execution': 'Execution',
  'persistence': 'Persistence',
  'privilege-escalation': 'Priv Esc',
  'defense-evasion': 'Defense Evasion',
  'credential-access': 'Credential Access',
  'discovery': 'Discovery',
  'lateral-movement': 'Lateral Movement',
  'collection': 'Collection',
  'exfiltration': 'Exfiltration',
  'command-and-control': 'C2',
  'impact': 'Impact'
};

@Component({
  selector: 'app-coverage',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './coverage.component.html'
})
export class CoverageComponent implements OnInit {
  private kpisService = inject(KpisService);

  tactics = ATT_CK_TACTICS;
  tacticLabels = TACTIC_LABELS;

  // Matrix: rows = techniques, cols = tactics
  matrix: Map<string, Map<string, CoverageCell>> = new Map();
  techniques: string[] = [];
  loading = true;
  error = '';

  // For tooltip
  hoveredCell: CoverageCell | null = null;

  // Summary stats
  totalTechniques = 0;
  testedTechniques = 0;
  wellDetectedTechniques = 0;

  ngOnInit(): void {
    forkJoin({
      techniques: this.kpisService.getTechniqueKpis().pipe(catchError(() => of([])))
    }).subscribe(({ techniques }) => {
      this.buildMatrix(techniques);
      this.loading = false;
    });
  }

  buildMatrix(kpis: TechniqueKpi[]): void {
    const techniqueSet = new Set<string>();

    // Initialize from data
    kpis.forEach(kpi => {
      techniqueSet.add(kpi.technique_id);
      if (!this.matrix.has(kpi.technique_id)) {
        this.matrix.set(kpi.technique_id, new Map());
      }
      const tactic = kpi.tactic?.toLowerCase().replace(/\s+/g, '-') || 'unknown';
      const rate = kpi.total_runs ? (kpi.successful_runs / kpi.total_runs) * 100 : 0;
      this.matrix.get(kpi.technique_id)!.set(tactic, {
        techniqueId: kpi.technique_id,
        tactic,
        rate,
        totalRuns: kpi.total_runs
      });
    });

    this.techniques = [...techniqueSet].sort();
    this.totalTechniques = this.techniques.length;
    this.testedTechniques = kpis.filter(k => k.total_runs > 0).length;
    this.wellDetectedTechniques = kpis.filter(k => k.total_runs > 0 && (k.successful_runs / k.total_runs) >= 0.8).length;
  }

  getCell(techniqueId: string, tactic: string): CoverageCell | null {
    return this.matrix.get(techniqueId)?.get(tactic) ?? null;
  }

  getCellClass(cell: CoverageCell | null): string {
    if (!cell || cell.totalRuns === 0) return 'bg-gray-700 text-gray-500 cursor-default';
    if (cell.rate === null) return 'bg-gray-700 text-gray-500';
    if (cell.rate >= 80) return 'bg-green-900 text-green-300 cursor-pointer hover:bg-green-800';
    if (cell.rate >= 50) return 'bg-amber-900 text-amber-300 cursor-pointer hover:bg-amber-800';
    return 'bg-red-900 text-red-300 cursor-pointer hover:bg-red-800';
  }

  getCellLabel(cell: CoverageCell | null): string {
    if (!cell || cell.totalRuns === 0) return '';
    return cell.rate !== null ? Math.round(cell.rate) + '%' : '?';
  }

  hasCoverageInRow(techniqueId: string): boolean {
    const row = this.matrix.get(techniqueId);
    if (!row) return false;
    return [...row.values()].some(c => c.totalRuns > 0);
  }
}
