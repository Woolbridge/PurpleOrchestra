import type {
  Run, Rule, Target, Campaign, KPIOverview, RuleKPI, TechniqueKPI,
  GeneratedTest, OrchestratorSession, OrchestratorSettings, MonitorSettings,
} from './types';

// ── base ──────────────────────────────────────────────────────────────────────
let _base = '';
export const setBase = (url: string) => { _base = url.replace(/\/$/, ''); };
export const getBase = () => _base;

async function req<T>(path: string, opts?: RequestInit): Promise<T> {
  const r = await fetch(`${_base}/api${path}`, {
    headers: { 'Content-Type': 'application/json', ...opts?.headers },
    ...opts,
  });
  if (!r.ok) {
    const msg = await r.text().catch(() => r.statusText);
    throw new Error(`${r.status}: ${msg}`);
  }
  return r.json() as Promise<T>;
}

async function reqBlob(path: string): Promise<Blob> {
  const r = await fetch(`${_base}/api${path}`);
  if (!r.ok) throw new Error(`${r.status}: ${r.statusText}`);
  return r.blob();
}

// ── runs ──────────────────────────────────────────────────────────────────────
export const getRuns     = ()        => req<Run[]>('/runs');
export const getRun      = (id: number) => req<Run>(`/runs/${id}`);
export const getRunReport = (id: number) => reqBlob(`/runs/${id}/report`);
export const runRule     = (ruleId: number, targetId: number) =>
  req<Run>(`/runs/rule/${ruleId}/target/${targetId}`, { method: 'POST' });

// ── rules ─────────────────────────────────────────────────────────────────────
export const getRules = () => req<Rule[]>('/rules');
export const getRule  = (id: number) => req<Rule>(`/rules/${id}`);

// ── targets ───────────────────────────────────────────────────────────────────
export const getTargets = () => req<Target[]>('/targets');
export const getTarget  = (id: number) => req<Target>(`/targets/${id}`);

// ── campaigns ─────────────────────────────────────────────────────────────────
export const getCampaigns    = () => req<Campaign[]>('/campaigns');
export const getCampaign     = (id: number) => req<Campaign>(`/campaigns/${id}`);
export const createCampaign  = (body: { name: string; description: string; items: unknown[] }) =>
  req<Campaign>('/campaigns', { method: 'POST', body: JSON.stringify(body) });
export const launchCampaign  = (id: number) =>
  req<{ message: string }>(`/campaigns/${id}/launch`, { method: 'POST' });

// ── kpis ──────────────────────────────────────────────────────────────────────
export const getKPIOverview   = () => req<KPIOverview>('/kpis/overview');
export const getRuleKPIs      = () => req<RuleKPI[]>('/kpis/rules');
export const getTechniqueKPIs = () => req<TechniqueKPI[]>('/kpis/techniques');
export const recomputeKPIs    = () => req<{ recomputed_rule_kpis: number; recomputed_technique_kpis: number }>('/kpis/recompute', { method: 'POST' });

// ── review queue ──────────────────────────────────────────────────────────────
export const getGeneratedTests = (status?: string) =>
  req<GeneratedTest[]>(`/generated-tests${status ? `?status=${status}` : ''}`);
export const approveTest = (id: number) =>
  req<GeneratedTest>(`/generated-tests/${id}/approve`, { method: 'PUT' });
export const rejectTest  = (id: number, reason: string) =>
  req<GeneratedTest>(`/generated-tests/${id}/reject`, {
    method: 'PUT', body: JSON.stringify({ reason }),
  });
export const runTest = (id: number) =>
  req<Run>(`/generated-tests/${id}/run`, { method: 'POST' });

// ── monitor ───────────────────────────────────────────────────────────────────
export const getMonitorSettings  = () => req<MonitorSettings>('/monitor/settings');
export const testConnections     = () => req<{ ok: boolean; message: string; caldera_url: string; wazuh_url: string }>('/monitor/test-connections', { method: 'POST' });
export const fetchCatalog        = (body: { agent_paw?: string }) =>
  req<{ agents: unknown[]; abilities: unknown[]; adversaries: unknown[] }>('/monitor/catalog', { method: 'POST', body: JSON.stringify(body) });
export const launchMonitor       = (body: Record<string, unknown>) =>
  req<{ job_id: string }>('/monitor/launch', { method: 'POST', body: JSON.stringify(body) });
export const getJobStatus        = (jobId: string) =>
  req<unknown>(`/monitor/jobs/${jobId}`);

// ── orchestrator ──────────────────────────────────────────────────────────────
export const getOrchestratorSettings    = () => req<OrchestratorSettings>('/orchestrator/settings');
export const updateOrchestratorSettings = (body: { provider: string; model: string; api_key?: string }) =>
  req<OrchestratorSettings>('/orchestrator/settings', { method: 'PUT', body: JSON.stringify(body) });
export const listOrchestratorSessions   = () => req<OrchestratorSession[]>('/orchestrator/sessions');
export const createOrchestratorSession  = () => req<OrchestratorSession>('/orchestrator/sessions', { method: 'POST' });
export const getOrchestratorSession     = (id: string) => req<OrchestratorSession>(`/orchestrator/sessions/${id}`);

export function openOrchestratorWS(sessionId?: string): WebSocket {
  const wsBase = _base.replace(/^http/, 'ws');
  const url = sessionId
    ? `${wsBase}/ws/orchestrator?session_id=${sessionId}`
    : `${wsBase}/ws/orchestrator`;
  return new WebSocket(url);
}
