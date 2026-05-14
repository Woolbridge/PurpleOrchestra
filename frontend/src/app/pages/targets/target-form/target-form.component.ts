import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { TargetsService } from '../../../core/services/targets.service';

const AVAILABLE_FEATURES = [
  'powershell', 'cmd', 'bash', 'python', 'mimikatz', 'sysinternals',
  'atomic-red-team', 'caldera', 'kali-tools', 'network-access'
];

@Component({
  selector: 'app-target-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './target-form.component.html'
})
export class TargetFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private targetsService = inject(TargetsService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  form!: FormGroup;
  isEdit = false;
  targetId: number | null = null;
  loading = false;
  error = '';
  availableFeatures = AVAILABLE_FEATURES;

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      ip: ['', [Validators.required]],
      platform: ['windows', Validators.required],
      wazuh_agent_name: [''],
      caldera_paw: [''],
      revert_script: [''],
      is_active: [true],
      features: this.fb.array([])
    });

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.targetId = Number(id);
      this.targetsService.getById(this.targetId).subscribe({
        next: (target) => {
          this.form.patchValue(target);
          // Clear and repopulate features
          const featuresArray = this.form.get('features') as FormArray;
          featuresArray.clear();
          (target.features || []).forEach(f => {
            featuresArray.push(this.fb.control(f));
          });
        },
        error: () => { this.error = 'Failed to load target'; }
      });
    }
  }

  get featuresArray(): FormArray {
    return this.form.get('features') as FormArray;
  }

  isFeatureSelected(feature: string): boolean {
    return this.featuresArray.value.includes(feature);
  }

  toggleFeature(feature: string): void {
    const features = this.featuresArray;
    const idx = features.value.indexOf(feature);
    if (idx >= 0) {
      features.removeAt(idx);
    } else {
      features.push(this.fb.control(feature));
    }
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = '';
    const data = this.form.value;

    const obs = this.isEdit && this.targetId
      ? this.targetsService.update(this.targetId, data)
      : this.targetsService.create(data);

    obs.subscribe({
      next: () => this.router.navigate(['/targets']),
      error: (e) => {
        this.error = e?.error?.detail || 'Failed to save target';
        this.loading = false;
      }
    });
  }
}
