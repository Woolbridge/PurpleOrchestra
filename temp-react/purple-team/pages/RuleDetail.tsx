import { useParams, useNavigate } from 'react-router-dom';
import { getRule } from '../api';
import { useApi } from '../hooks';
import {
  PageShell, Card, TestabilityBadge, ErrorBanner, SkeletonCards, Btn, MonoText,
} from '../components';

function KV({ label, value }: { label: string; value?: string | number | null }) {
  return (
    <div>
      <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3 }}>
        {label}
      </div>
      <div style={{ fontSize: 13, color: value != null ? 'var(--text-primary)' : 'var(--text-muted)' }}>
        {value != null && value !== '' ? String(value) : '—'}
      </div>
    </div>
  );
}

export default function RuleDetail() {
  const { id }   = useParams<{ id: string }>();
  const nav      = useNavigate();
  const { data: rule, loading, error, reload } = useApi(() => getRule(Number(id)), [id]);

  if (loading && !rule) {
    return <PageShell title="Rule Detail"><SkeletonCards count={3} /></PageShell>;
  }

  if (error || !rule) {
    return (
      <PageShell title="Rule Detail">
        <ErrorBanner message={error ?? 'Rule not found'} onRetry={reload} />
      </PageShell>
    );
  }

  return (
    <PageShell
      title={`Rule ${rule.wazuh_rule_id}`}
      subtitle={rule.title}
      actions={<Btn variant="secondary" size="sm" onClick={() => nav(-1)}>← Back</Btn>}
    >
      <div style={{ maxWidth: 760, display: 'flex', flexDirection: 'column', gap: 16 }}>

        <Card style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Wazuh Rule ID</div>
              <MonoText style={{ fontSize: 18 }}>{rule.wazuh_rule_id}</MonoText>
            </div>
            <TestabilityBadge status={rule.testability_status} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 16 }}>
            <KV label="Level"     value={rule.level} />
            <KV label="Platform"  value={rule.platform} />
            <KV label="Technique" value={rule.mapped_technique} />
            <KV label="Category"  value={rule.category} />
          </div>
        </Card>

        {rule.description && (
          <Card style={{ padding: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
              Description
            </div>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{rule.description}</p>
          </Card>
        )}

        {rule.test_command && (
          <Card style={{ padding: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
              Test Command
            </div>
            <div style={{
              background: 'var(--surface-0)', borderRadius: 'var(--radius-md)', padding: '12px 14px',
              fontFamily: '"JetBrains Mono Variable", monospace', fontSize: 12,
              color: 'var(--text-primary)', whiteSpace: 'pre-wrap', wordBreak: 'break-all',
            }}>
              {rule.test_command}
            </div>
          </Card>
        )}

        {rule.test_notes && (
          <Card style={{ padding: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
              Notes
            </div>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{rule.test_notes}</p>
          </Card>
        )}

      </div>
    </PageShell>
  );
}
