import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent),
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'targets',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/targets/targets-list/targets-list.component').then(m => m.TargetsListComponent)
  },
  {
    path: 'targets/new',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/targets/target-form/target-form.component').then(m => m.TargetFormComponent)
  },
  {
    path: 'targets/:id/edit',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/targets/target-form/target-form.component').then(m => m.TargetFormComponent)
  },
  {
    path: 'rules',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/rules/rules-list/rules-list.component').then(m => m.RulesListComponent)
  },
  {
    path: 'rules/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/rules/rule-detail/rule-detail.component').then(m => m.RuleDetailComponent)
  },
  {
    path: 'runs',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/runs/runs-list/runs-list.component').then(m => m.RunsListComponent)
  },
  {
    path: 'runs/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/runs/run-detail/run-detail.component').then(m => m.RunDetailComponent)
  },
  {
    path: 'campaigns',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/campaigns/campaigns-list/campaigns-list.component').then(m => m.CampaignsListComponent)
  },
  {
    path: 'campaigns/new',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/campaigns/campaign-builder/campaign-builder.component').then(m => m.CampaignBuilderComponent)
  },
  {
    path: 'campaigns/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/campaigns/campaign-builder/campaign-builder.component').then(m => m.CampaignBuilderComponent)
  },
  {
    path: 'kpis',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/kpis/kpis.component').then(m => m.KpisComponent)
  },
  {
    path: 'coverage',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/coverage/coverage.component').then(m => m.CoverageComponent)
  },
  {
    path: 'monitor',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/monitor/monitor.component').then(m => m.MonitorComponent)
  },
  {
    path: 'review-queue',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/review-queue/review-queue.component').then(m => m.ReviewQueueComponent)
  },
  {
    path: 'orchestrator',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/orchestrator/orchestrator.component').then(m => m.OrchestratorComponent)
  },
];
