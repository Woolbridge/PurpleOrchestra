import { useNavigate } from 'react-router-dom';
import { getCampaigns } from '../api';
import { useApi } from '../hooks';
import {
  PageShell, DataTable, Th, Td, Tr, Card, Btn,
  ErrorBanner, EmptyState, SkeletonRows, fmtDate,
} from '../components';

const STATUS_COLOR: Record<string, string> = {
  draft:     'var(--signal-dim)',
  running:   'var(--signal-live)',
  completed: 'var(--tlp-green)',
  failed:    'var(--tlp-red)',
};

export default function Campaigns() {
  const nav = useNavigate();
  const { data, loading, error, reload } = useApi(getCampaigns);

  return (
    <PageShell
      title="Campaigns"
      subtitle="Orchestrated test campaigns"
      actions={
        <div style={{ display: 'flex', gap: 8 }}>
          <Btn variant="secondary" size="sm" onClick={reload}>Refresh</Btn>
          <Btn variant="primary"   size="sm" onClick={() => nav('new')}>+ New Campaign</Btn>
        </div>
      }
    >
      {error && <ErrorBanner message={error} onRetry={reload} />}

      <DataTable>
        <thead>
          <tr>
            <Th>#</Th><Th>Name</Th><Th>Description</Th>
            <Th>Items</Th><Th>Status</Th><Th>Created</Th><Th></Th>
          </tr>
        </thead>
        {loading ? <SkeletonRows cols={7} /> : (
          <tbody>
            {(data ?? []).length === 0
              ? <tr><td colSpan={7}><EmptyState title="No campaigns" sub='Click "+ New Campaign" to create one' /></td></tr>
              : (data ?? []).map(c => {
                const color = STATUS_COLOR[c.status?.toLowerCase()] ?? 'var(--signal-dim)';
                return (
                  <Tr key={c.id} onClick={() => nav(`${c.id}`)}>
                    <Td><span style={{ color: 'var(--brand-hex)', fontWeight: 600 }}>#{c.id}</span></Td>
                    <Td><span style={{ fontWeight: 600 }}>{c.name}</span></Td>
                    <Td style={{ color: 'var(--text-muted)', maxWidth: 220 }}>
                      <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {c.description ?? '—'}
                      </span>
                    </Td>
                    <Td>{c.items?.length ?? 0}</Td>
                    <Td>
                      <span style={{
                        display: 'inline-block', padding: '2px 8px', borderRadius: 99, fontSize: 11,
                        background: `color-mix(in srgb, ${color} 12%, transparent)`,
                        border: `1px solid color-mix(in srgb, ${color} 35%, transparent)`,
                        color, fontWeight: 500, textTransform: 'capitalize',
                      }}>
                        {c.status ?? 'draft'}
                      </span>
                    </Td>
                    <Td style={{ color: 'var(--text-muted)' }}>{fmtDate(c.created_at)}</Td>
                    <Td>
                      <span style={{ fontSize: 11, color: 'var(--brand-hex)' }}>View →</span>
                    </Td>
                  </Tr>
                );
              })
            }
          </tbody>
        )}
      </DataTable>
    </PageShell>
  );
}
