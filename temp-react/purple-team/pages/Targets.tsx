import { useState } from 'react';
import { getTargets } from '../api';
import { useApi } from '../hooks';
import {
  PageShell, DataTable, Th, Td, Tr, Card, Btn,
  ErrorBanner, EmptyState, SkeletonRows, MonoText, fmtDate,
} from '../components';
import type { Target } from '../types';

const PLATFORM_ICON: Record<string, string> = {
  windows: '🪟', linux: '🐧', macos: '🍎',
};

export default function Targets() {
  const { data, loading, error, reload } = useApi(getTargets);
  const [search, setSearch] = useState('');

  const filtered = (data ?? []).filter(t =>
    !search || t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.ip.includes(search) || t.platform.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PageShell
      title="Targets"
      subtitle="Registered test targets"
      actions={<Btn variant="secondary" size="sm" onClick={reload}>Refresh</Btn>}
    >
      {error && <ErrorBanner message={error} onRetry={reload} />}

      <div style={{ marginBottom: 12 }}>
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by name, IP or platform…"
          style={{
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)', padding: '7px 12px',
            color: 'var(--text-primary)', fontSize: 12, outline: 'none', width: 280,
          }}
        />
      </div>

      <DataTable>
        <thead>
          <tr>
            <Th>Name</Th><Th>IP</Th><Th>Platform</Th>
            <Th>Wazuh Agent</Th><Th>Caldera PAW</Th>
            <Th>Status</Th><Th>Last Seen</Th>
          </tr>
        </thead>
        {loading ? <SkeletonRows cols={7} /> : (
          <tbody>
            {filtered.length === 0
              ? <tr><td colSpan={7}><EmptyState title="No targets found" /></td></tr>
              : filtered.map(t => <TargetRow key={t.id} target={t} />)
            }
          </tbody>
        )}
      </DataTable>
    </PageShell>
  );
}

function TargetRow({ target: t }: { target: Target }) {
  return (
    <Tr>
      <Td>
        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{t.name}</span>
      </Td>
      <Td><MonoText>{t.ip}</MonoText></Td>
      <Td>
        <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <span>{PLATFORM_ICON[t.platform.toLowerCase()] ?? '💻'}</span>
          <span style={{ textTransform: 'capitalize' }}>{t.platform}</span>
        </span>
      </Td>
      <Td><MonoText>{t.wazuh_agent_name ?? '—'}</MonoText></Td>
      <Td><MonoText>{t.caldera_paw ?? '—'}</MonoText></Td>
      <Td>
        <span style={{
          display: 'inline-block', padding: '2px 8px', borderRadius: 99, fontSize: 11,
          background: t.is_active ? 'color-mix(in srgb, var(--tlp-green) 12%, transparent)' : 'color-mix(in srgb, var(--signal-dim) 15%, transparent)',
          color: t.is_active ? 'var(--tlp-green)' : 'var(--signal-dim)',
          border: `1px solid ${t.is_active ? 'color-mix(in srgb, var(--tlp-green) 35%, transparent)' : 'var(--border)'}`,
          fontWeight: 500,
        }}>
          {t.is_active ? 'Active' : 'Inactive'}
        </span>
      </Td>
      <Td style={{ color: 'var(--text-muted)' }}>{fmtDate(t.last_seen)}</Td>
    </Tr>
  );
}
