import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { KpisService } from '../../core/services/kpis.service';
import { RuleKpi, TechniqueKpi, KpiOverview } from '../../core/models/kpi.model';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, Chart, registerables } from 'chart.js';

// Register all Chart.js components
Chart.register(...registerables);

@Component({
  selector: 'app-kpis',
  standalone: true,
  imports: [CommonModule, RouterModule, BaseChartDirective],
  templateUrl: './kpis.component.html'
})
export class KpisComponent implements OnInit {
  private kpisService = inject(KpisService);

  ruleKpis: RuleKpi[] = [];
  techniqueKpis: TechniqueKpi[] = [];
  overview: KpiOverview | null = null;
  loading = true;
  error = '';

  // Bar chart - top weak rules
  weakRulesChartData: ChartData<'bar'> = { labels: [], datasets: [] };
  weakRulesChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: { display: true, text: 'Detection Rate by Rule (%)', color: '#e5e7eb' }
    },
    scales: {
      x: { ticks: { color: '#9ca3af' }, grid: { color: '#374151' } },
      y: {
        min: 0, max: 100,
        ticks: { color: '#9ca3af' },
        grid: { color: '#374151' }
      }
    }
  };

  // Doughnut chart - overall detection
  doughnutData: ChartData<'doughnut'> = { labels: [], datasets: [] };
  doughnutOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom', labels: { color: '#e5e7eb' } },
      title: { display: true, text: 'Overall Run Distribution', color: '#e5e7eb' }
    }
  };

  // Technique bar chart
  techniqueChartData: ChartData<'bar'> = { labels: [], datasets: [] };
  techniqueChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y' as const,
    plugins: {
      legend: { display: false },
      title: { display: true, text: 'Detection Rate by Technique (%)', color: '#e5e7eb' }
    },
    scales: {
      x: { min: 0, max: 100, ticks: { color: '#9ca3af' }, grid: { color: '#374151' } },
      y: { ticks: { color: '#9ca3af', font: { size: 10 } }, grid: { color: '#374151' } }
    }
  };

  ngOnInit(): void {
    forkJoin({
      overview: this.kpisService.getOverview().pipe(catchError(() => of(null))),
      rules: this.kpisService.getRuleKpis().pipe(catchError(() => of([]))),
      techniques: this.kpisService.getTechniqueKpis().pipe(catchError(() => of([])))
    }).subscribe(({ overview, rules, techniques }) => {
      this.overview = overview;
      this.ruleKpis = rules;
      this.techniqueKpis = techniques;
      this.loading = false;
      this.buildCharts(overview, rules, techniques);
    });
  }

  buildCharts(overview: KpiOverview | null, rules: RuleKpi[], techniques: TechniqueKpi[]): void {
    // Doughnut
    if (overview) {
      this.doughnutData = {
        labels: ['Detected', 'Partial', 'Missed', 'Other'],
        datasets: [{
          data: [
            overview.detected_runs,
            overview.partial_runs,
            overview.missed_runs,
            Math.max(0, overview.total_runs - overview.detected_runs - overview.partial_runs - overview.missed_runs)
          ],
          backgroundColor: ['#166534', '#92400e', '#991b1b', '#374151'],
          borderColor: ['#4ade80', '#fbbf24', '#f87171', '#6b7280'],
          borderWidth: 1
        }]
      };
    }

    // Rule bar chart - top 10 worst
    const sortedRules = [...rules]
      .sort((a, b) => {
        const rateA = a.total_runs ? a.detected_runs / a.total_runs : 0;
        const rateB = b.total_runs ? b.detected_runs / b.total_runs : 0;
        return rateA - rateB;
      })
      .slice(0, 10);

    this.weakRulesChartData = {
      labels: sortedRules.map(r => r.rule_title || ('Rule ' + r.rule_id)),
      datasets: [{
        data: sortedRules.map(r => r.total_runs ? (r.detected_runs / r.total_runs) * 100 : 0),
        backgroundColor: sortedRules.map(r => {
          const rate = r.total_runs ? (r.detected_runs / r.total_runs) * 100 : 0;
          return rate >= 80 ? '#166534' : rate >= 50 ? '#92400e' : '#991b1b';
        }),
        borderRadius: 4
      }]
    };

    // Technique chart
    const topTechniques = [...techniques].slice(0, 15);
    this.techniqueChartData = {
      labels: topTechniques.map(t => t.technique_id),
      datasets: [{
        data: topTechniques.map(t => t.total_runs ? (t.successful_runs / t.total_runs) * 100 : 0),
        backgroundColor: topTechniques.map(t => {
          const rate = t.total_runs ? (t.successful_runs / t.total_runs) * 100 : 0;
          return rate >= 80 ? '#166534' : rate >= 50 ? '#92400e' : '#991b1b';
        }),
        borderRadius: 4
      }]
    };
  }

  getDetectionRate(kpi: RuleKpi): number {
    if (!kpi.total_runs) return 0;
    return (kpi.detected_runs / kpi.total_runs) * 100;
  }

  getRateClass(rate: number): string {
    if (rate >= 80) return 'text-green-400';
    if (rate >= 50) return 'text-amber-400';
    return 'text-red-400';
  }
}
