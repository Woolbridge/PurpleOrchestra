import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { Observable, of, firstValueFrom } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { AiService } from '../../../core/services/ai.service';
import { RulesService } from '../../../core/services/rules.service';
import { KpisService } from '../../../core/services/kpis.service';
import { TargetsService } from '../../../core/services/targets.service';
import { RunsService } from '../../../core/services/runs.service';
import {
  OrchestratorService,
  OrchestratorSettingsRead,
  OrchestratorProvider,
  ModelOption,
} from '../../../core/services/orchestrator.service';
import { Rule } from '../../../core/models/rule.model';
import { RuleKpi } from '../../../core/models/kpi.model';
import { Target } from '../../../core/models/target.model';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-rule-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './rule-detail.component.html'
})
export class RuleDetailComponent implements OnInit {
  private aiService = inject(AiService);
  private rulesService = inject(RulesService);
  private kpisService = inject(KpisService);
  private targetsService = inject(TargetsService);
  private runsService = inject(RunsService);
  private orchestratorService = inject(OrchestratorService);
  private route = inject(ActivatedRoute);

  rule$!: Observable<Rule | null>;
  kpi$!: Observable<RuleKpi | null>;
  targets$!: Observable<Target[]>;
  currentRule: Rule | null = null;
  availableTargets: Target[] = [];
  selectedTargetId: number | null = null;
  launching = false;
  launchResult = '';
  launchError = '';
  generating = false;
  generateResult = '';
  generateError = '';
  wazuhRuleId = '';

  settingsSummary: OrchestratorSettingsRead | null = null;
  showSettings = false;
  isSavingSettings = false;
  settingsError = '';
  settingsForm: { provider: OrchestratorProvider; model: string; apiKey: string } = {
    provider: 'nvidia_nim',
    model: 'meta/llama-3.3-70b-instruct',
    apiKey: '',
  };

  get modelsForCurrentProvider(): ModelOption[] {
    return this.settingsSummary?.available_models?.[this.settingsForm.provider] ?? [];
  }

  get activeProviderLabel(): string {
    return this.settingsSummary?.available_providers.find(p => p.value === this.settingsSummary?.provider)?.label
      ?? this.settingsSummary?.provider ?? '—';
  }

  ngOnInit(): void {
    this.wazuhRuleId = this.route.snapshot.paramMap.get('id') ?? '';
    this.orchestratorService.getSettings().pipe(catchError(() => of(null))).subscribe(s => {
      this.settingsSummary = s;
      if (s) {
        this.settingsForm = { provider: s.provider, model: s.model, apiKey: '' };
      }
    });

    this.rule$ = this.rulesService.getById(this.wazuhRuleId).pipe(
      tap(rule => { this.currentRule = rule; }),
      catchError(() => of(null))
    );

    this.kpi$ = this.kpisService.getRuleKpis().pipe(
      map(kpis => kpis.find(k => k.wazuh_rule_id === this.wazuhRuleId) ?? null),
      catchError(() => of(null))
    );

    this.targets$ = this.targetsService.getAll().pipe(
      tap(targets => { this.availableTargets = targets; }),
      catchError(() => of([]))
    );
  }

  launchRun(): void {
    if (!this.selectedTargetId) return;
    this.launching = true;
    this.launchError = '';
    this.launchResult = '';
    this.runsService.runRule(this.currentRule!.id, this.selectedTargetId).subscribe({
      next: (run) => {
        this.launchResult = `Run #${run.id} started (${run.status})`;
        this.launching = false;
      },
      error: (e) => {
        this.launchError = e?.error?.detail || 'Failed to launch run';
        this.launching = false;
      }
    });
  }

  generateReviewItem(): void {
    if (!this.selectedTargetId || !this.currentRule) return;
    const target = this.availableTargets.find(item => item.id === this.selectedTargetId);
    if (!target) {
      this.generateError = 'Selected target could not be loaded.';
      return;
    }

    this.generating = true;
    this.generateError = '';
    this.generateResult = '';
    this.aiService.generateRuleTest({
      rule_id: this.currentRule.id,
      target_id: target.id,
      rule: {
        id: this.currentRule.id,
        wazuh_rule_id: this.currentRule.wazuh_rule_id,
        title: this.currentRule.title,
        description: this.currentRule.description,
        groups: this.currentRule.groups,
        level: this.currentRule.level,
        platform: this.currentRule.platform,
        mapped_technique: this.currentRule.mapped_technique,
      },
      target: {
        id: target.id,
        name: target.name,
        ip: target.ip,
        platform: target.platform,
        features: target.features,
        wazuh_agent_name: target.wazuh_agent_name,
        caldera_paw: target.caldera_paw,
      },
      constraints: {
        max_command_length: 512,
        allowed_write_dirs: ['/tmp', 'C:\\Windows\\Temp', '%TEMP%'],
      },
    }).subscribe({
      next: (generatedTest) => {
        this.generateResult = `Queued review item #${generatedTest.id} for ${target.name}.`;
        this.generating = false;
      },
      error: (e) => {
        this.generateError = e?.error?.detail || 'Failed to generate review item';
        this.generating = false;
      }
    });
  }

  getDetectionRate(kpi: RuleKpi): number {
    if (!kpi.total_runs) return 0;
    return (kpi.detected_runs / kpi.total_runs) * 100;
  }

  openSettings(): void {
    if (this.settingsSummary) {
      this.settingsForm = { provider: this.settingsSummary.provider, model: this.settingsSummary.model, apiKey: '' };
    }
    this.settingsError = '';
    this.showSettings = true;
  }

  closeSettings(): void { this.showSettings = false; }

  onProviderChange(): void {
    const models = this.modelsForCurrentProvider;
    if (models.length > 0) this.settingsForm.model = models[0].value;
  }

  async saveSettings(): Promise<void> {
    if (!this.settingsForm.model.trim()) {
      this.settingsError = 'Model is required.';
      return;
    }
    this.isSavingSettings = true;
    this.settingsError = '';
    try {
      const updated = await firstValueFrom(this.orchestratorService.updateSettings({
        provider: this.settingsForm.provider,
        model: this.settingsForm.model.trim(),
        api_key: this.settingsForm.apiKey.trim() || undefined,
      }));
      this.settingsSummary = updated;
      this.showSettings = false;
    } catch (e: any) {
      this.settingsError = e?.error?.detail || 'Failed to save settings.';
    } finally {
      this.isSavingSettings = false;
    }
  }

  getLevelBadgeColor(level: number | null): string {
    if (level == null) return 'bg-gray-700 text-gray-300';
    if (level >= 12) return 'bg-red-900 text-red-300';
    if (level >= 8) return 'bg-orange-900 text-orange-300';
    if (level >= 4) return 'bg-amber-900 text-amber-300';
    return 'bg-gray-700 text-gray-300';
  }

  getTestabilityBadge(status: string): string {
    const map: Record<string, string> = {
      pending: 'bg-gray-700 text-gray-300',
      automatable: 'bg-green-900 text-green-300',
      partially_automatable: 'bg-amber-900 text-amber-300',
      not_automatable: 'bg-red-900 text-red-300',
    };
    return map[status] ?? 'bg-gray-700 text-gray-400';
  }
}
