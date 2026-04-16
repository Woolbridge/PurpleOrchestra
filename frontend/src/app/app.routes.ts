import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'targets',
    loadComponent: () => import('./pages/targets/targets-list/targets-list.component').then(m => m.TargetsListComponent)
  },
  {
    path: 'targets/new',
    loadComponent: () => import('./pages/targets/target-form/target-form.component').then(m => m.TargetFormComponent)
  },
  {
    path: 'targets/:id/edit',
    loadComponent: () => import('./pages/targets/target-form/target-form.component').then(m => m.TargetFormComponent)
  },
  {
    path: 'scenarios',
    loadComponent: () => import('./pages/scenarios/scenarios-list/scenarios-list.component').then(m => m.ScenariosListComponent)
  },
  {
    path: 'scenarios/:id',
    loadComponent: () => import('./pages/scenarios/scenario-detail/scenario-detail.component').then(m => m.ScenarioDetailComponent)
  },
  {
    path: 'rules',
    loadComponent: () => import('./pages/rules/rules-list/rules-list.component').then(m => m.RulesListComponent)
  },
  {
    path: 'rules/:id',
    loadComponent: () => import('./pages/rules/rule-detail/rule-detail.component').then(m => m.RuleDetailComponent)
  },
  {
    path: 'runs',
    loadComponent: () => import('./pages/runs/runs-list/runs-list.component').then(m => m.RunsListComponent)
  },
  {
    path: 'runs/:id',
    loadComponent: () => import('./pages/runs/run-detail/run-detail.component').then(m => m.RunDetailComponent)
  },
  {
    path: 'campaigns',
    loadComponent: () => import('./pages/campaigns/campaigns-list/campaigns-list.component').then(m => m.CampaignsListComponent)
  },
  {
    path: 'campaigns/new',
    loadComponent: () => import('./pages/campaigns/campaign-builder/campaign-builder.component').then(m => m.CampaignBuilderComponent)
  },
  {
    path: 'campaigns/:id',
    loadComponent: () => import('./pages/campaigns/campaign-builder/campaign-builder.component').then(m => m.CampaignBuilderComponent)
  },
  {
    path: 'kpis',
    loadComponent: () => import('./pages/kpis/kpis.component').then(m => m.KpisComponent)
  },
  {
    path: 'coverage',
    loadComponent: () => import('./pages/coverage/coverage.component').then(m => m.CoverageComponent)
  },
  {
    path: 'monitor',
    loadComponent: () => import('./pages/monitor/monitor.component').then(m => m.MonitorComponent)
  },
  {
    path: 'review-queue',
    loadComponent: () => import('./pages/review-queue/review-queue.component').then(m => m.ReviewQueueComponent)
  },
  {
    path: 'orchestrator',
    loadComponent: () => import('./pages/orchestrator/orchestrator.component').then(m => m.OrchestratorComponent)
  },
];
