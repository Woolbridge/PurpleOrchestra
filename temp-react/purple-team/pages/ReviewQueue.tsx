import { useState } from 'react';
import { getGeneratedTests, approveTest, rejectTest, runTest } from '../api';
import { useApi } from '../hooks';
import {
  PageShell, Card, DataTable, Th, Td, Tr,
  ErrorBanner, EmptyState, SkeletonRows, Btn, MonoText, StatusBadge, fmtDate,
} from '../components';
import type { GeneratedTest } from '../types';

type ActionState = Record<number, 'approving' | 'rejecting' | 'running' | null>;

export default function ReviewQueue() {
  const { data, loading, error, reload } = useApi(getGeneratedTests);
  const [actions, setActions] = useState<ActionState>({});
  const [msgs, setMsgs]       = useState<Record<number, { type: 'ok' | 'err'; text: string }>>({});

  function setAction(id: number, state: ActionState[number]) {
    setActions(p => ({ ...p, [id]: state }));
  }

  function setMsg(id: number, type: 'ok' | 'err', text: string) {
    setMsgs(p => ({ ...p, [id]: { type, text } }));
    setTimeout(() => setMsgs(p => { const n = { ...p }; delete n[id]; return n; }), 4000);
  }

  async function handleApprove(test: GeneratedTest) {
    setAction(test.id, 'approving');
    try { await approveTest(test.id); setMsg(test.id, 'ok', 'Approved'); reload(); }
    catch (e: any) { setMsg(test.id, 'err', e.message); }
    finally { setAction(test.id, null); }
  }

  async function handleReject(test: GeneratedTest) {
    setAction(test.id, 'rejecting');
    try { await rejectTest(test.id, ''); setMsg(test.id, 'ok', 'Rejected'); reload(); }
    catch (e: any) { setMsg(test.id, 'err', e.message); }
    finally { setAction(test.id, null); }
  }

  async function handleRun(test: GeneratedTest) {
    setAction(test.id, 'running');
    try { await runTest(test.id); setMsg(test.id, 'ok', 'Test queued'); reload(); }
    catch (e: any) { setMsg(test.id, 'err', e.message); }
    finally { setAction(test.id, null); }
  }

  const tests    = data ?? [];
  const pending  = tests.filter(t => t.safety_review_status === 'pending');
  const reviewed = tests.filter(t => t.safety_review_status !== 'pending');

  return (
    <PageShell
      title="Review Queue"
      subtitle="AI-generated test cases awaiting review"
      actions={<Btn variant="secondary" size="sm" onClick={reload}>Refresh</Btn>}
    >
      {error && <ErrorBanner message={error} onRetry={reload} />}

      {/* pending */}
      <Card style={{ marginBottom: 20 }}>
        <div style={{ padding: '10px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>Pending Review</span>
          {pending.length > 0 && (
            <span style={{
              display: 'inline-block', padding: '1px 7px', borderRadius: 99, fontSize: 11,
              background: 'color-mix(in srgb, var(--tlp-amber) 15%, transparent)',
              border: '1px solid color-mix(in srgb, var(--tlp-amber) 35%, transparent)',
              color: 'var(--tlp-amber)', fontWeight: 600,
            }}>{pending.length}</span>
          )}
        </div>
        <DataTable>
          <thead>
            <tr>
              <Th>#</Th><Th>Rule</Th><Th>Target</Th>
              <Th>Model</Th><Th>Created</Th><Th>Actions</Th>
            </tr>
          </thead>
          {loading ? <SkeletonRows cols={6} /> : (
            <tbody>
              {pending.length === 0
                ? <tr><td colSpan={6}><EmptyState title="No pending tests" sub="All caught up!" /></td></tr>
                : pending.map(t => (
                  <tr key={t.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <Td><span style={{ color: 'var(--brand-hex)', fontWeight: 600 }}>#{t.id}</span></Td>
                    <Td>
                      {t.rule_title
                        ? <span style={{ fontSize: 12 }}>{t.rule_title}</span>
                        : <MonoText>Rule #{t.rule_id}</MonoText>}
                    </Td>
                    <Td style={{ color: 'var(--text-secondary)' }}>
                      {t.target_name ?? `Target #${t.target_id}`}
                    </Td>
                    <Td style={{ color: 'var(--text-muted)', fontSize: 11 }}>{t.generator_model ?? '—'}</Td>
                    <Td style={{ color: 'var(--text-muted)' }}>{fmtDate(t.created_at)}</Td>
                    <Td>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        {msgs[t.id] && (
                          <span style={{ fontSize: 11, color: msgs[t.id].type === 'ok' ? 'var(--tlp-green)' : 'var(--tlp-red)' }}>
                            {msgs[t.id].text}
                          </span>
                        )}
                        <Btn variant="primary" size="sm"
                          onClick={() => handleApprove(t)}
                          disabled={!!actions[t.id]}>
                          {actions[t.id] === 'approving' ? '…' : '✓ Approve'}
                        </Btn>
                        <Btn variant="ghost" size="sm"
                          onClick={() => handleRun(t)}
                          disabled={!!actions[t.id]}>
                          {actions[t.id] === 'running' ? '…' : '▶ Run'}
                        </Btn>
                        <button
                          onClick={() => handleReject(t)}
                          disabled={!!actions[t.id]}
                          style={{ background: 'none', border: 'none', color: 'var(--tlp-red)', cursor: 'pointer', fontSize: 13, padding: '2px 4px' }}>
                          {actions[t.id] === 'rejecting' ? '…' : '✕'}
                        </button>
                      </div>
                    </Td>
                  </tr>
                ))
              }
            </tbody>
          )}
        </DataTable>
      </Card>

      {/* reviewed */}
      {reviewed.length > 0 && (
        <Card>
          <div style={{ padding: '10px 16px', borderBottom: '1px solid var(--border)', fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>
            Reviewed ({reviewed.length})
          </div>
          <DataTable>
            <thead>
              <tr>
                <Th>#</Th><Th>Rule</Th><Th>Target</Th><Th>Status</Th><Th>Created</Th>
              </tr>
            </thead>
            <tbody>
              {reviewed.map(t => (
                <Tr key={t.id}>
                  <Td><span style={{ color: 'var(--brand-hex)', fontWeight: 600 }}>#{t.id}</span></Td>
                  <Td>{t.rule_title ?? <MonoText>Rule #{t.rule_id}</MonoText>}</Td>
                  <Td style={{ color: 'var(--text-secondary)' }}>{t.target_name ?? `Target #${t.target_id}`}</Td>
                  <Td><StatusBadge status={t.safety_review_status} /></Td>
                  <Td style={{ color: 'var(--text-muted)' }}>{fmtDate(t.created_at)}</Td>
                </Tr>
              ))}
            </tbody>
          </DataTable>
        </Card>
      )}
    </PageShell>
  );
}
