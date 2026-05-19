import { useState } from 'react';
import { getTechniqueKPIs } from '../api';
import { useApi } from '../hooks';
import {
  PageShell, Card, ErrorBanner, EmptyState, Btn, MonoText, DetectionRateBar,
} from '../components';

const TIER_COLOR: Record<string, string> = {
  high:    'var(--tlp-green)',
  medium:  'var(--tlp-amber)',
  low:     'var(--tlp-red)',
  none:    'var(--signal-dim)',
};

function tier(pct: number | null): string {
  if (pct == null) return 'none';
  if (pct >= 75) return 'high';
  if (pct >= 40) return 'medium';
  return 'low';
}

function TierDot({ pct }: { pct: number | null }) {
  const t = tier(pct);
  return (
    <span style={{
      display: 'inline-block', width: 8, height: 8, borderRadius: '50%',
      background: TIER_COLOR[t], marginRight: 6, flexShrink: 0,
    }} />
  );
}

export default function Coverage() {
  const { data, loading, error, reload } = useApi(getTechniqueKPIs);
  const [view, setView] = useState<'grid' | 'list'>('grid');

  const techniques = data ?? [];

  const covered   = techniques.filter(t => (t.detection_rate_pct ?? 0) >= 75).length;
  const partial   = techniques.filter(t => { const p = t.detection_rate_pct ?? 0; return p > 0 && p < 75; }).length;
  const untested  = techniques.filter(t => t.total_runs === 0).length;
  const missed    = techniques.filter(t => t.total_runs > 0 && (t.detection_rate_pct ?? 0) === 0).length;

  return (
    <PageShell
      title="ATT&CK Coverage"
      subtitle="MITRE technique detection coverage"
      actions={
        <div style={{ display: 'flex', gap: 6 }}>
          <Btn variant={view === 'grid' ? 'primary' : 'secondary'} size="sm" onClick={() => setView('grid')}>Grid</Btn>
          <Btn variant={view === 'list' ? 'primary' : 'secondary'} size="sm" onClick={() => setView('list')}>List</Btn>
          <Btn variant="secondary" size="sm" onClick={reload}>Refresh</Btn>
        </div>
      }
    >
      {error && <ErrorBanner message={error} onRetry={reload} />}

      {/* legend */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 16, flexWrap: 'wrap' }}>
        {[
          { label: 'High (≥75%)',    color: TIER_COLOR.high,   count: covered },
          { label: 'Medium (40–74%)',color: TIER_COLOR.medium,  count: partial },
          { label: 'Low (<40%)',     color: TIER_COLOR.low,    count: missed },
          { label: 'Untested',       color: TIER_COLOR.none,   count: untested },
        ].map(({ label, color, count }) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-secondary)' }}>
            <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: color }} />
            {label}
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{count}</span>
          </div>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 8 }}>
          {Array.from({ length: 24 }).map((_, i) => (
            <div key={i} style={{ height: 60, borderRadius: 'var(--radius-md)', background: 'var(--surface-2)', animation: 'pulse 1.5s ease-in-out infinite' }} />
          ))}
        </div>
      ) : techniques.length === 0 ? (
        <EmptyState title="No techniques" sub="Run tests to populate coverage" />
      ) : view === 'grid' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 8 }}>
          {techniques.map(t => {
            const pct = t.detection_rate_pct ?? null;
            const color = TIER_COLOR[tier(pct)];
            return (
              <div key={t.technique_id} style={{
                background: 'var(--surface-2)',
                border: `1px solid color-mix(in srgb, ${color} 30%, var(--border))`,
                borderRadius: 'var(--radius-md)',
                padding: '10px 12px',
                position: 'relative',
                overflow: 'hidden',
              }}>
                <div style={{
                  position: 'absolute', top: 0, left: 0, width: `${pct ?? 0}%`, height: 3,
                  background: color,
                }} />
                <div style={{ fontFamily: 'monospace', fontSize: 11, fontWeight: 700, color, marginBottom: 4 }}>
                  {t.technique_id}
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 6 }}>
                  {t.rule_count} rule{t.rule_count !== 1 ? 's' : ''} · {t.total_runs} run{t.total_runs !== 1 ? 's' : ''}
                </div>
                <div style={{ fontSize: 12, fontWeight: 600, color }}>
                  {pct != null ? `${pct.toFixed(0)}%` : 'No runs'}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Card>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Technique', 'Rules', 'Runs', 'Detected', 'Missed', 'Coverage'].map(h => (
                  <th key={h} style={{ padding: '8px 12px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {techniques.map(t => {
                const pct = t.detection_rate_pct ?? null;
                const color = TIER_COLOR[tier(pct)];
                return (
                  <tr key={t.technique_id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '8px 12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        <TierDot pct={pct} />
                        <MonoText>{t.technique_id}</MonoText>
                      </div>
                    </td>
                    <td style={{ padding: '8px 12px', color: 'var(--text-secondary)' }}>{t.rule_count}</td>
                    <td style={{ padding: '8px 12px', color: 'var(--text-secondary)' }}>{t.total_runs}</td>
                    <td style={{ padding: '8px 12px', color: 'var(--tlp-green)' }}>{t.detected}</td>
                    <td style={{ padding: '8px 12px', color: 'var(--tlp-red)' }}>{t.missed}</td>
                    <td style={{ padding: '8px 12px', minWidth: 140 }}>
                      <DetectionRateBar pct={pct ?? 0} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}
    </PageShell>
  );
}
