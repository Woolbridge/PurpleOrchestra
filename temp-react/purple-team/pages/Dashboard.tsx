import { useNavigate } from 'react-router-dom';
import { getKPIOverview } from '../api';
import { useApi } from '../hooks';
import {
  PageShell, StatCard, Card, DataTable, Th, Td, Tr,
  StatusBadge, HealthBadge, DetectionRateBar, SkeletonCards, ErrorBanner,
  Btn, fmtDate,
} from '../components';

export default function Dashboard() {
  const nav = useNavigate();
  const { data, loading, error, reload } = useApi(getKPIOverview);

  return (
    <PageShell
      title="Dashboard"
      subtitle="Purple Team Platform overview"
      actions={<Btn variant="secondary" size="sm" onClick={reload}>Refresh</Btn>}
    >
      {error && <ErrorBanner message={error} onRetry={reload} />}

      {loading && !data && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <SkeletonCards count={5} />
          <SkeletonCards count={2} />
        </div>
      )}

      {data && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* stat row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12 }}>
            <StatCard label="Total Runs"     value={data.total_runs} />
            <StatCard label="Detected"       value={data.detected_runs} color="var(--tlp-green)" />
            <StatCard label="Missed"         value={data.missed_runs}   color="var(--tlp-red)" />
            <StatCard label="Partial"        value={data.partial_runs}  color="var(--tlp-amber)" />
            <StatCard
              label="Detection Rate"
              value={`${data.detection_rate.toFixed(1)}%`}
              color={data.detection_rate >= 80 ? 'var(--tlp-green)' : data.detection_rate >= 50 ? 'var(--tlp-amber)' : 'var(--tlp-red)'}
            />
          </div>

          {/* coverage + health row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
            <StatCard label="ATT&CK Coverage"
              value={`${data.techniques_tested} / ${data.techniques_total}`}
              sub={`${data.technique_coverage.toFixed(1)}% techniques tested`}
            />
            <StatCard label="Rules Tested"
              value={`${data.rules_tested} / ${data.rules_total}`}
            />
            <Card style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Platform Health
              </div>
              <HealthBadge status={data.health_status} />
            </Card>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

            {/* recent runs */}
            <Card>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>
                Recent Runs
              </div>
              <DataTable>
                <thead>
                  <tr><Th>ID</Th><Th>Mode</Th><Th>Status</Th><Th>Started</Th></tr>
                </thead>
                <tbody>
                  {data.recent_runs.map(r => (
                    <Tr key={r.id} onClick={() => nav(`runs/${r.id}`)}>
                      <Td><span style={{ color: 'var(--brand-hex)', fontWeight: 600 }}>#{r.id}</span></Td>
                      <Td style={{ textTransform: 'capitalize' }}>{r.mode}</Td>
                      <Td><StatusBadge status={r.status} /></Td>
                      <Td style={{ color: 'var(--text-muted)' }}>{fmtDate(r.started_at)}</Td>
                    </Tr>
                  ))}
                </tbody>
              </DataTable>
            </Card>

            {/* weakest rules */}
            <Card>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>
                Weakest Rules
              </div>
              <div style={{ padding: 8 }}>
                {data.weakest_rules.map(r => (
                  <div key={r.id} style={{
                    display: 'flex', alignItems: 'center', gap: 10, padding: '8px',
                    borderRadius: 'var(--radius-sm)',
                  }}
                    onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.background = 'var(--surface-3)'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = 'transparent'; }}
                  >
                    <span style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'monospace', minWidth: 40 }}>
                      {r.wazuh_rule_id ?? `#${r.rule_id}`}
                    </span>
                    <span style={{ flex: 1, fontSize: 11, color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {r.rule_title ?? '—'}
                    </span>
                    <DetectionRateBar rate={r.detection_rate} />
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}
    </PageShell>
  );
}
