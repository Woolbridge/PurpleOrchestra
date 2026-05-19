import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { CampaignsService } from '../../../core/services/campaigns.service';
import { RulesService } from '../../../core/services/rules.service';
import { TargetsService } from '../../../core/services/targets.service';
import { Rule } from '../../../core/models/rule.model';
import { Target } from '../../../core/models/target.model';
import { Campaign } from '../../../core/models/campaign.model';

@Component({
  selector: 'app-campaign-builder',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterModule],
  templateUrl: './campaign-builder.component.html'
})
export class CampaignBuilderComponent implements OnInit {
  private fb = inject(FormBuilder);
  private campaignsService = inject(CampaignsService);
  private rulesService = inject(RulesService);
  private targetsService = inject(TargetsService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  form!: FormGroup;
  allRules: Rule[] = [];
  targets$!: Observable<Target[]>;
  campaign: Campaign | null = null;
  isEdit = false;
  loading = false;
  error = '';
  success = '';
  launching = false;

  addRuleId: number | null = null;
  addTargetId: number | null = null;
  ruleSearch = '';
  selectedRule: Rule | null = null;
  showRuleDropdown = false;

  get filteredRules(): Rule[] {
    if (!this.ruleSearch) return this.allRules.slice(0, 20);
    const q = this.ruleSearch.toLowerCase();
    return this.allRules.filter(r => r.title.toLowerCase().includes(q)).slice(0, 20);
  }

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      description: [''],
      items: this.fb.array([])
    });

    this.rulesService.getAll().pipe(catchError(() => of([]))).subscribe(rules => {
      this.allRules = rules;
    });
    this.targets$ = this.targetsService.getAll().pipe(catchError(() => of([])));

    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.isEdit = true;
      this.campaignsService.getById(Number(id)).subscribe({
        next: (campaign) => {
          this.campaign = campaign;
          this.form.patchValue({ name: campaign.name, description: campaign.description });
          const itemsArray = this.form.get('items') as FormArray;
          itemsArray.clear();
          (campaign.items || []).forEach(item => {
            itemsArray.push(this.fb.group(item));
          });
        },
        error: () => { this.error = 'Failed to load campaign'; }
      });
    }
  }

  selectRule(rule: Rule): void {
    this.selectedRule = rule;
    this.addRuleId = rule.id;
    this.ruleSearch = rule.title;
    this.showRuleDropdown = false;
  }

  hideDropdown(): void {
    setTimeout(() => { this.showRuleDropdown = false; }, 150);
  }

  getRuleTitle(ruleId: number): string {
    return this.allRules.find(r => r.id === ruleId)?.title || `Rule #${ruleId}`;
  }

  get items(): FormArray {
    return this.form.get('items') as FormArray;
  }

  addItem(): void {
    if (!this.addTargetId || !this.addRuleId) return;
    this.items.push(this.fb.group({ rule_id: this.addRuleId, target_id: this.addTargetId }));
    this.addRuleId = null;
    this.selectedRule = null;
    this.ruleSearch = '';
  }

  removeItem(index: number): void {
    this.items.removeAt(index);
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = '';
    this.campaignsService.create(this.form.value).subscribe({
      next: (c) => {
        this.success = `Campaign "${c.name}" created!`;
        this.loading = false;
        setTimeout(() => this.router.navigate(['/campaigns']), 1500);
      },
      error: (e) => {
        this.error = e?.error?.detail || 'Failed to save campaign';
        this.loading = false;
      }
    });
  }

  launchCampaign(): void {
    if (!this.campaign) return;
    this.launching = true;
    this.campaignsService.launch(this.campaign.id).subscribe({
      next: (result) => {
        this.success = result.message || 'Campaign launched!';
        this.launching = false;
      },
      error: (e) => {
        this.error = e?.error?.detail || 'Failed to launch';
        this.launching = false;
      }
    });
  }
}
