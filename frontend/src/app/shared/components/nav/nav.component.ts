import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';

interface NavItem {
  label: string;
  route: string;
  icon: string;
}

@Component({
  selector: 'app-nav',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './nav.component.html'
})
export class NavComponent {
  router = inject(Router);

  navItems: NavItem[] = [
    { label: 'Dashboard', route: '/dashboard', icon: 'dashboard' },
    { label: 'Targets', route: '/targets', icon: 'computer' },
    { label: 'Scenarios', route: '/scenarios', icon: 'science' },
    { label: 'Rules', route: '/rules', icon: 'rule' },
    { label: 'Runs', route: '/runs', icon: 'play_circle' },
    { label: 'Campaigns', route: '/campaigns', icon: 'campaign' },
    { label: 'KPI Analytics', route: '/kpis', icon: 'bar_chart' },
    { label: 'ATT&CK Coverage', route: '/coverage', icon: 'grid_view' },
    { label: 'Live Monitor', route: '/monitor', icon: 'monitor_heart' },
    { label: 'Review Queue', route: '/review-queue', icon: 'rate_review' },
    { label: 'Orchestrator', route: '/orchestrator', icon: 'smart_toy' },
  ];

  isActive(route: string): boolean {
    return this.router.url.startsWith(route);
  }
}
