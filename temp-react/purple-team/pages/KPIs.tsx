import { useState } from 'react';
import { getKPIOverview, getRuleKPIs, getTechniqueKPIs, recomputeKPIs } from '../api';
import { useApi } from '../hooks';
import {
  PageShell, Card, StatCard, DataTable, Th, Td, Tr, DetectionRateBar,
  ErrorBanner, EmptyState, SkeletonCards, SkeletonRows, Btn, TestabilityBadge, MonoText,
} from '../components';

export default function KPIs() {
  const { data: overview, loading: ovLoading, error: ovError, reload: ovReload } = useApi(getKPIOverview);
  const { data: ruleKPIs, loading: rkLoading, error: rkError, reload: rkReload } = useApi(getRuleKPIs);
  const { data: techKPIs, loading: tkLoading, reload: tkReload } = useApi(getTechniqueKPIs);
  const [recomputing, setRecomputing] = useState(false);
  const [recomputeMsg, setRecomputeMsg] = useState<string | null>(null);

  async function handleRecompute() {
    setRecomputing(true); setRecomputeMsg(null);
    try {
      await recomputeKPIs();
      setRecomputeMsg('KPIs recomputed.');
      ovReload(); rkReload(); tkReload();
    } catch (e: any) {
      setRecomputeMsg(`Error: ${e.message}`);
    } finally { setRecomputing(false); }
  }

  return (
    <PageShell
      title="KPIs"
      subtitle="Detection performance metrics"
      actions={
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {recomputeMsg && (
            <span style={{ fontSize: 11, color: recomputeMsg.startsWith('Error') ? 'var(--tlp-red)' : 'var(--tlp-green)' }}>
              {recomputeMsg}
            </span>
          )}
          <Btn variant="primary" size="sm" onClick={handleRecompute} disabled={recomputing}>
            {recomputing ? 'Recomputing…' : '⟳ Recompute KPIs'}
          </Btn>
        </div>
      }
    >
      {ovError && <ErrorBanner message={ovError} onRetry={ovReload} />}
      {rkError && <ErrorBanner message={rkError} onRetry={rkReload} />}

      {/* overview stats */}
      {ovLoading
        ? <SkeletonCards count={4} />
        : overview && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12, marginBottom: 20 }}>
            <StatCard label="Total Runs" value={overview.total_runs} />
            <StatCard label="Detected" value={overview.detected} accent="var(--tlp-green)" />
            <StatCard label="Missed" value={overview.missed} accent="var(--tlp-red)" />
            <StatCard label="Partial" value={overview.partial} accent="var(--tlp-amber)" />
            <StatCard
              label="Detection Rate"
              value={`${overview.detection_rate_pct?.toFixed(1) ?? '—'}%`}
              accent="var(--brand-hex)"
            />
            <StatCard label="Rules Tested" value={overview.rules_tested} />
            <StatCard label="Avg Delay" value={overview.avg_detection_delay_seconds != null ? `${overview.avg_detection_delay_seconds.toFixed(1)}s` : '—'} />
          </div>
        )
      }

      {/* per-rule table */}
      <Card style={{ marginBottom: 20 }}>
        <div style={{ padding: '10px 16px', borderBottom: '1px solid var(--border)', fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>
          Per-Rule Detection Rates
        </div>
        <DataTable>
          <thead>
            <tr>
              <Th>Rule ID</Th><Th>Title</Th><Th>Testability</Th>
              <Th>Runs</Th><Th>Detected</Th><Th>Missed</Th><Th>Rate</Th>
              <Th>Avg Delay</Th>
            </tr>
          </thead>
          {rkLoading ? <SkeletonRows cols={8} /> : (
            <tbody>
              {(ruleKPIs ?? []).length === 0
                ? <tr><td colSpan={8}><EmptyState title="No rule KPIs" sub="Run tests to populate" /></td></tr>
                : (ruleKPIs ?? []).map(r => (
                  <Tr key={r.rule_id}>
                    <Td><MonoText>{r.wazuh_rule_id ?? `#${r.rule_id}`}</MonoText></Td>
                    <Td style={{ maxWidth: 260 }}>
                      <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 12 }}>
                        {r.title ?? '—'}
                      </span>
                    </Td>
                    <Td><TestabilityBadge status={r.testability_status} /></Td>
                    <Td style={{ color: 'var(--text-secondary)' }}>{r.total_runs}</Td>
                    <Td style={{ color: 'var(--tlp-green)' }}>{r.detected}</Td>
                    <Td style={{ color: 'var(--tlp-red)' }}>{r.missed}</Td>
                    <Td style={{ minWidth: 120 }}>
                      <DetectionRateBar pct={r.detection_rate_pct ?? 0} />
                    </Td>
                    <Td style={{ color: 'var(--text-secondary)' }}>
                      {r.avg_detection_delay_seconds != null ? `${r.avg_detection_delay_seconds.toFixed(1)}s` : '—'}
                    </Td>
                  </Tr>
                ))
              }
            </tbody>
          )}
        </DataTable>
      </Card>

      {/* per-technique table */}
      <Card>
        <div style={{ padding: '10px 16px', borderBottom: '1px solid var(--border)', fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>
          Per-Technique Coverage
        </div>
        <DataTable>
          <thead>
            <tr>
              <Th>Technique</Th><Th>Rules</Th><Th>Runs</Th>
              <Th>Detected</Th><Th>Missed</Th><Th>Rate</Th>
            </tr>
          </thead>
          {tkLoading ? <SkeletonRows cols={6} /> : (
            <tbody>
              {(techKPIs ?? []).length === 0
                ? <tr><td colSpan={6}><EmptyState title="No technique KPIs" /></td></tr>
                : (techKPIs ?? []).map(t => (
                  <Tr key={t.technique_id}>
                    <Td><MonoText>{t.technique_id}</MonoText></Td>
                    <Td style={{ color: 'var(--text-secondary)' }}>{t.rule_count}</Td>
                    <Td style={{ color: 'var(--text-secondary)' }}>{t.total_runs}</Td>
                    <Td style={{ color: 'var(--tlp-green)' }}>{t.detected}</Td>
                    <Td style={{ color: 'var(--tlp-red)' }}>{t.missed}</Td>
                    <Td style={{ minWidth: 120 }}>
                      <DetectionRateBar pct={t.detection_rate_pct ?? 0} />
                    </Td>
                  </Tr>
                ))
              }
            </tbody>
          )}
        </DataTable>
      </Card>
    </PageShell>
  );
}
