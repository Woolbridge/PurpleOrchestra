import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getRun, getRunReport } from '../api';
import { useApi } from '../hooks';
import {
  PageShell, Card, StatusBadge, DataTable, Th, Td, Tr,
  ErrorBanner, SkeletonCards, Btn, MonoText, fmtDate, fmtDuration,
} from '../components';

const LOG_COLOR: Record<string, string> = {
  SUCCESS:  'var(--tlp-green)',
  DETECTED: 'var(--tlp-green)',
  ERROR:    'var(--tlp-red)',
  FAILED:   'var(--tlp-red)',
  MISSED:   'var(--tlp-red)',
  WARNING:  'var(--tlp-amber)',
  PARTIAL:  'var(--tlp-amber)',
};

function logColor(line: string): string {
  for (const [key, color] of Object.entries(LOG_COLOR)) {
    if (line.includes(`[${key}]`) || line.includes(key)) return color;
  }
  return 'var(--text-muted)';
}

export default function RunDetail() {
  const { id }   = useParams<{ id: string }>();
  const nav      = useNavigate();
  const { data: run, loading, error, reload } = useApi(() => getRun(Number(id)), [id]);
  const [downloading, setDownloading] = useState(false);

  function downloadReport() {
    if (!run) return;
    setDownloading(true);
    getRunReport(run.id)
      .then(blob => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = `run_${run.id}_report.pdf`;
        document.body.appendChild(a); a.click();
        document.body.removeChild(a); URL.revokeObjectURL(url);
      })
      .finally(() => setDownloading(false));
  }

  if (loading && !run) {
    return (
      <PageShell title="Run Detail">
        <SkeletonCards count={4} />
      </PageShell>
    );
  }

  if (error || !run) {
    return (
      <PageShell title="Run Detail">
        <ErrorBanner message={error ?? 'Run not found'} onRetry={reload} />
      </PageShell>
    );
  }

  const logLines = run.execution_log?.split('\n') ?? [];

  return (
    <PageShell
      title={`Run #${run.id}`}
      subtitle={run.run_uuid}
      actions={
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Btn variant="secondary" size="sm" onClick={() => nav(-1)}>← Back</Btn>
          <Btn variant="primary" size="sm" onClick={downloadReport} disabled={downloading}>
            {downloading ? '⏳ Generating…' : '⬇ Download PDF'}
          </Btn>
        </div>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

        {/* header card */}
        <Card style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>UUID</div>
              <MonoText>{run.run_uuid}</MonoText>
            </div>
            <StatusBadge status={run.status} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 16 }}>
            {[
              ['Mode',             run.mode],
              ['Target',           `#${run.target_id}`],
              ['Rule',             run.wazuh_rule_id ?? (run.rule_id ? `#${run.rule_id}` : '—')],
              ['Started',          fmtDate(run.started_at)],
              ['Ended',            fmtDate(run.ended_at)],
              ['Duration',         fmtDuration(run.started_at, run.ended_at)],
              ['Detection Delay',  run.detection_delay_seconds != null ? `${run.detection_delay_seconds}s` : '—'],
            ].map(([label, value]) => (
              <div key={label as string}>
                <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3 }}>
                  {label}
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-primary)', textTransform: label === 'Mode' ? 'capitalize' : undefined }}>
                  {value}
                </div>
              </div>
            ))}
          </div>
          {run.notes && (
            <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
              <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Notes</div>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>{run.notes}</p>
            </div>
          )}
        </Card>

        {/* execution log */}
        <Card>
          <div style={{ padding: '10px 16px', borderBottom: '1px solid var(--border)', fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontFamily: 'monospace' }}>$</span> Execution Log
            <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--text-muted)', fontWeight: 400 }}>{logLines.length} lines</span>
          </div>
          {logLines.length === 0
            ? <div style={{ padding: '16px', fontSize: 12, color: 'var(--text-muted)' }}>No execution log.</div>
            : (
              <div style={{
                background: 'var(--surface-0)', padding: 16, maxHeight: 360,
                overflow: 'auto', fontFamily: '"JetBrains Mono Variable", monospace',
                fontSize: 11, lineHeight: 1.6,
              }} className="scrollbar-thin">
                {logLines.map((line, i) => (
                  <div key={i} style={{ color: logColor(line), padding: '1px 0' }}>{line || ' '}</div>
                ))}
              </div>
            )}
        </Card>

      </div>
    </PageShell>
  );
}
