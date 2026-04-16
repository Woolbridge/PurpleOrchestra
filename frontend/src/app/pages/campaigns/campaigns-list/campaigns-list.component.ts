import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { CampaignsService } from '../../../core/services/campaigns.service';
import { Campaign } from '../../../core/models/campaign.model';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-campaigns-list',
  standalone: true,
  imports: [CommonModule, RouterModule, StatusBadgeComponent],
  templateUrl: './campaigns-list.component.html'
})
export class CampaignsListComponent implements OnInit {
  private campaignsService = inject(CampaignsService);

  campaigns$!: Observable<Campaign[]>;
  launching = false;
  launchError = '';
  launchSuccess = '';

  ngOnInit(): void {
    this.campaigns$ = this.campaignsService.getAll().pipe(
      catchError(() => of([]))
    );
  }

  launchCampaign(event: Event, id: number): void {
    event.stopPropagation();
    event.preventDefault();
    this.launching = true;
    this.launchError = '';
    this.launchSuccess = '';
    this.campaignsService.launch(id).subscribe({
      next: (result) => {
        this.launchSuccess = result.message || `Campaign #${id} launched!`;
        this.launching = false;
        this.campaigns$ = this.campaignsService.getAll().pipe(catchError(() => of([])));
      },
      error: (e) => {
        this.launchError = e?.error?.detail || 'Failed to launch campaign';
        this.launching = false;
      }
    });
  }
}
