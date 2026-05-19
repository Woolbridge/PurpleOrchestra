import { useState, useEffect, useRef } from 'react';
import {
  getMonitorSettings, testConnections, fetchCatalog,
  launchMonitor, getJobStatus,
} from '../api';
import { useApi } from '../hooks';
import {
  PageShell, Card, ErrorBanner, EmptyState, Btn, MonoText, StatusBadge,
} from '../components';
import type { CalderaAgent, CalderaAbility, JobSnapshot } from '../types';

type TestResult = { ok: boolean; message: string; caldera_url: string; wazuh_url: string };

function Label({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>
      {children}
    </div>
  );
}

export default function Monitor() {
  const { data: settings, loading: sLoading, error: sError } = useApi(getMonitorSettings);

  const [testing, setTesting]       = useState(false);
  const [testResult, setTestResult] = useState<TestResult | null>(null);

  const [fetching, setFetching]     = useState(false);
  const [agents, setAgents]         = useState<CalderaAgent[]>([]);
  const [abilities, setAbilities]   = useState<CalderaAbility[]>([]);
  const [catalogErr, setCatalogErr] = useState<string | null>(null);

  const [selectedAgent,   setSelectedAgent]   = useState('');
  const [selectedAbility, setSelectedAbility] = useState('');
  const [launchMode, setLaunchMode]           = useState<'rule' | 'scenario'>('rule');
  const [ruleIdInput, setRuleIdInput]         = useState('');

  const [job, setJob]             = useState<JobSnapshot | null>(null);
  const [launching, setLaunching] = useState(false);
  const [launchErr, setLaunchErr] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => { if (pollRef.current) clearInterval(pollRef.current); }, []);

  async function handleTestConnections() {
    setTesting(true); setTestResult(null);
    try {
      const r = await testConnections();
      setTestResult(r);
    } finally { setTesting(false); }
  }

  async function handleFetchCatalog() {
    setFetching(true); setCatalogErr(null);
    try {
      const r = await fetchCatalog({});
      setAgents(r.agents ?? []);
      setAbilities(r.abilities ?? []);
    } catch (e: any) {
      setCatalogErr(e.message);
    } finally { setFetching(false); }
  }

  function startPolling(jobId: string) {
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = setInterval(async () => {
      try {
        const snap = await getJobStatus(jobId);
        setJob(snap);
        if (!['pending', 'running'].includes(snap.status?.toLowerCase() ?? '')) {
          clearInterval(pollRef.current!);
        }
      } catch {}
    }, 3000);
  }

  async function handleLaunch() {
    setLaunching(true); setLaunchErr(null); setJob(null);
    try {
      const payload: Record<string, unknown> = {
        agent_paw:  selectedAgent  || undefined,
        ability_id: selectedAbility || undefined,
        mode:       launchMode,
        rule_id:    ruleIdInput ? Number(ruleIdInput) : undefined,
      };
      const r = await launchMonitor(payload);
      if (r.job_id) startPolling(r.job_id);
      setJob(r);
    } catch (e: any) {
      setLaunchErr(e.message);
    } finally { setLaunching(false); }
  }

  const logLines: string[] = job?.logs ?? [];

  return (
    <PageShell title="Live Monitor" subtitle="Caldera attack execution &amp; Wazuh detection">
      {sError && <ErrorBanner message={sError} />}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

        {/* connection status */}
        <Card style={{ padding: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>Connections</div>
            <Btn variant="secondary" size="sm" onClick={handleTestConnections} disabled={testing}>
              {testing ? 'Testing…' : 'Test Connections'}
            </Btn>
          </div>

          {sLoading ? (
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Loading settings…</div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {[
                { label: 'Wazuh API',   url: settings?.wazuh_url },
                { label: 'Caldera API', url: settings?.caldera_url },
              ].map(({ label, url }) => (
                <div key={label} style={{ background: 'var(--surface-1)', borderRadius: 'var(--radius-md)', padding: '10px 14px' }}>
                  <Label>{label}</Label>
                  <MonoText>{url ?? '—'}</MonoText>
                  {testResult && (
                    <div style={{ marginTop: 6, fontSize: 11, fontWeight: 600, color: testResult.ok ? 'var(--tlp-green)' : 'var(--tlp-red)' }}>
                      {testResult.ok ? '✓ Connected' : '✗ Failed'}
                      {testResult.message && <span style={{ fontWeight: 400, marginLeft: 6 }}>{testResult.message}</span>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* catalog */}
        <Card style={{ padding: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>
              Caldera Catalog
              {agents.length > 0 && (
                <span style={{ marginLeft: 8, fontSize: 11, color: 'var(--text-muted)', fontWeight: 400 }}>
                  {agents.length} agents · {abilities.length} abilities
                </span>
              )}
            </div>
            <Btn variant="secondary" size="sm" onClick={handleFetchCatalog} disabled={fetching}>
              {fetching ? 'Fetching…' : 'Fetch Catalog'}
            </Btn>
          </div>
          {catalogErr && <div style={{ fontSize: 12, color: 'var(--tlp-red)', marginBottom: 10 }}>{catalogErr}</div>}

          {agents.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <Label>Agent</Label>
                <select value={selectedAgent} onChange={e => setSelectedAgent(e.target.value)}
                  style={{ width: '100%', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '6px 10px', color: 'var(--text-primary)', fontSize: 12, outline: 'none' }}>
                  <option value="">— Any agent —</option>
                  {agents.map(a => <option key={a.paw} value={a.paw}>{a.host} ({a.paw})</option>)}
                </select>
              </div>
              <div>
                <Label>Ability</Label>
                <select value={selectedAbility} onChange={e => setSelectedAbility(e.target.value)}
                  style={{ width: '100%', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '6px 10px', color: 'var(--text-primary)', fontSize: 12, outline: 'none' }}>
                  <option value="">— Any ability —</option>
                  {abilities.map(ab => <option key={ab.ability_id} value={ab.ability_id}>{ab.name}</option>)}
                </select>
              </div>
            </div>
          ) : (
            !fetching && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Fetch catalog to see available agents and abilities.</div>
          )}
        </Card>

        {/* launch */}
        <Card style={{ padding: 18 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 12 }}>Launch Attack</div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            {(['rule', 'scenario'] as const).map(m => (
              <Btn key={m} variant={launchMode === m ? 'primary' : 'ghost'} size="sm" onClick={() => setLaunchMode(m)}>
                {m.charAt(0).toUpperCase() + m.slice(1)}
              </Btn>
            ))}
          </div>
          {launchMode === 'rule' && (
            <div style={{ marginBottom: 12 }}>
              <Label>Rule ID</Label>
              <input value={ruleIdInput} onChange={e => setRuleIdInput(e.target.value)}
                placeholder="e.g. 42"
                style={{ width: 140, background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '6px 10px', color: 'var(--text-primary)', fontSize: 12, outline: 'none' }}
              />
            </div>
          )}
          {launchErr && <div style={{ fontSize: 12, color: 'var(--tlp-red)', marginBottom: 8 }}>{launchErr}</div>}
          <Btn variant="primary" onClick={handleLaunch} disabled={launching}>
            {launching ? 'Launching…' : '▶ Launch'}
          </Btn>
        </Card>

        {/* job output */}
        {job && (
          <Card>
            <div style={{ padding: '10px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>Job Output</span>
              {job.job_id && <MonoText>{job.job_id}</MonoText>}
              <StatusBadge status={job.status} />
            </div>
            {logLines.length === 0
              ? <div style={{ padding: 16, fontSize: 12, color: 'var(--text-muted)' }}>No output yet…</div>
              : (
                <div style={{
                  background: 'var(--surface-0)', padding: 16, maxHeight: 320, overflow: 'auto',
                  fontFamily: '"JetBrains Mono Variable", monospace', fontSize: 11, lineHeight: 1.6,
                }} className="scrollbar-thin">
                  {logLines.map((line, i) => (
                    <div key={i} style={{ color: 'var(--text-muted)', padding: '1px 0' }}>{line || ' '}</div>
                  ))}
                </div>
              )
            }
          </Card>
        )}

      </div>
    </PageShell>
  );
}
