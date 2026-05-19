import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getRuns } from '../api';
import { useApi } from '../hooks';
import {
  PageShell, DataTable, Th, Td, Tr, StatusBadge, Select,
  ErrorBanner, EmptyState, SkeletonRows, MonoText, Btn, fmtDate, fmtDuration,
} from '../components';
import type { RunStatus } from '../types';

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'DETECTED', label: 'Detected' },
  { value: 'MISSED', label: 'Missed' },
  { value: 'PARTIAL', label: 'Partial' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'RUNNING', label: 'Running' },
  { value: 'EXECUTION_FAILED', label: 'Execution Failed' },
  { value: 'ENV_NOT_COMPATIBLE', label: 'Env Not Compatible' },
  { value: 'NOT_TESTABLE_AUTOMATICALLY', label: 'Not Testable Auto' },
];

const MODE_OPTIONS = [
  { value: '', label: 'All modes' },
  { value: 'rule', label: 'Rule' },
  { value: 'scenario', label: 'Scenario' },
];

export default function RunsList() {
  const nav = useNavigate();
  const { data, loading, error, reload } = useApi(getRuns);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterMode, setFilterMode]     = useState('');

  const filtered = (data ?? []).filter(r =>
    (!filterStatus || r.status === filterStatus) &&
    (!filterMode   || r.mode   === filterMode)
  );

  return (
    <PageShell
      title="Runs"
      subtitle={data ? `${data.length} total runs` : 'Test execution runs'}
      actions={<Btn variant="secondary" size="sm" onClick={reload}>Refresh</Btn>}
    >
      {error && <ErrorBanner message={error} onRetry={reload} />}

      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <Select value={filterStatus} onChange={setFilterStatus} options={STATUS_OPTIONS} />
        <Select value={filterMode}   onChange={setFilterMode}   options={MODE_OPTIONS}   />
      </div>

      <DataTable>
        <thead>
          <tr>
            <Th>#</Th><Th>Mode</Th><Th>Target</Th><Th>Rule</Th>
            <Th>Status</Th><Th>Duration</Th><Th>Detection Delay</Th><Th>Started</Th>
          </tr>
        </thead>
        {loading ? <SkeletonRows cols={8} /> : (
          <tbody>
            {filtered.length === 0
              ? <tr><td colSpan={8}><EmptyState title="No runs found" /></td></tr>
              : filtered.map(r => (
                <Tr key={r.id} onClick={() => nav(`${r.id}`)}>
                  <Td><span style={{ color: 'var(--brand-hex)', fontWeight: 600 }}>#{r.id}</span></Td>
                  <Td style={{ textTransform: 'capitalize', color: 'var(--text-secondary)' }}>{r.mode}</Td>
                  <Td><MonoText>Target #{r.target_id}</MonoText></Td>
                  <Td>
                    <MonoText>
                      {r.wazuh_rule_id ?? (r.rule_id ? `Rule #${r.rule_id}` : '—')}
                    </MonoText>
                  </Td>
                  <Td><StatusBadge status={r.status} /></Td>
                  <Td style={{ color: 'var(--text-secondary)' }}>{fmtDuration(r.started_at, r.ended_at)}</Td>
                  <Td style={{ color: 'var(--text-secondary)' }}>
                    {r.detection_delay_seconds != null ? `${r.detection_delay_seconds}s` : '—'}
                  </Td>
                  <Td style={{ color: 'var(--text-muted)' }}>{fmtDate(r.started_at)}</Td>
                </Tr>
              ))
            }
          </tbody>
        )}
      </DataTable>
    </PageShell>
  );
}
