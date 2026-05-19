import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getRules } from '../api';
import { useApi } from '../hooks';
import {
  PageShell, DataTable, Th, Td, Tr, TestabilityBadge, Select,
  ErrorBanner, EmptyState, SkeletonRows, MonoText, Btn,
} from '../components';

const TESTABILITY_OPTIONS = [
  { value: '', label: 'All testability' },
  { value: 'automatable', label: 'Automatable' },
  { value: 'partially_automatable', label: 'Partially automatable' },
  { value: 'not_automatable', label: 'Not automatable' },
  { value: 'pending', label: 'Pending' },
];

export default function Rules() {
  const nav = useNavigate();
  const { data, loading, error, reload } = useApi(getRules);
  const [search, setSearch] = useState('');
  const [filterTestability, setFilterTestability] = useState('');

  const filtered = (data ?? []).filter(r => {
    const matchSearch = !search ||
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.wazuh_rule_id.includes(search) ||
      (r.mapped_technique ?? '').toLowerCase().includes(search.toLowerCase());
    const matchTest = !filterTestability || r.testability_status === filterTestability;
    return matchSearch && matchTest;
  });

  return (
    <PageShell
      title="Rules"
      subtitle={data ? `${data.length} Wazuh detection rules` : 'Detection rules'}
      actions={<Btn variant="secondary" size="sm" onClick={reload}>Refresh</Btn>}
    >
      {error && <ErrorBanner message={error} onRetry={reload} />}

      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by title, rule ID or technique…"
          style={{
            flex: 1, maxWidth: 360, background: 'var(--surface-2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)', padding: '7px 12px',
            color: 'var(--text-primary)', fontSize: 12, outline: 'none',
          }}
        />
        <Select value={filterTestability} onChange={setFilterTestability} options={TESTABILITY_OPTIONS} />
      </div>

      <DataTable>
        <thead>
          <tr>
            <Th>Rule ID</Th><Th>Title</Th><Th>Level</Th>
            <Th>Platform</Th><Th>Technique</Th><Th>Testability</Th>
          </tr>
        </thead>
        {loading ? <SkeletonRows cols={6} /> : (
          <tbody>
            {filtered.length === 0
              ? <tr><td colSpan={6}><EmptyState title="No rules match" sub="Adjust search or filter" /></td></tr>
              : filtered.map(r => (
                <Tr key={r.id} onClick={() => nav(`${r.id}`)}>
                  <Td><MonoText>{r.wazuh_rule_id}</MonoText></Td>
                  <Td style={{ maxWidth: 320 }}>
                    <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {r.title}
                    </span>
                  </Td>
                  <Td>
                    <span style={{
                      display: 'inline-block', padding: '1px 7px', borderRadius: 99, fontSize: 11,
                      background: 'var(--surface-3)', color: 'var(--text-secondary)', fontFamily: 'monospace',
                    }}>{r.level ?? '—'}</span>
                  </Td>
                  <Td style={{ textTransform: 'capitalize', color: 'var(--text-secondary)' }}>{r.platform ?? '—'}</Td>
                  <Td>
                    {r.mapped_technique
                      ? <MonoText>{r.mapped_technique}</MonoText>
                      : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                  </Td>
                  <Td><TestabilityBadge status={r.testability_status} /></Td>
                </Tr>
              ))
            }
          </tbody>
        )}
      </DataTable>
    </PageShell>
  );
}
