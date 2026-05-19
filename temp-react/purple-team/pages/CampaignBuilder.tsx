import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCampaign, createCampaign, launchCampaign, getRules, getTargets } from '../api';
import { useApi } from '../hooks';
import {
  PageShell, Card, DataTable, Th, Td, Btn,
  ErrorBanner, Input, MonoText, fmtDate,
} from '../components';
import type { Rule, Target, CampaignItem } from '../types';

export default function CampaignBuilder() {
  const { id }  = useParams<{ id: string }>();
  const nav     = useNavigate();
  const isNew   = !id || id === 'new';

  const { data: existing } = useApi(
    () => isNew ? Promise.resolve(null) : getCampaign(Number(id)), [id]
  );
  const { data: allRules }   = useApi(getRules);
  const { data: allTargets } = useApi(getTargets);

  const [name, setName]         = useState('');
  const [desc, setDesc]         = useState('');
  const [items, setItems]       = useState<CampaignItem[]>([]);
  const [ruleSearch, setRuleSearch] = useState('');
  const [selectedRule,  setSelectedRule]  = useState<Rule | null>(null);
  const [selectedTarget, setSelectedTarget] = useState<number | null>(null);
  const [showDrop, setShowDrop] = useState(false);
  const [saving,    setSaving]    = useState(false);
  const [launching, setLaunching] = useState(false);
  const [msg, setMsg]           = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (existing) {
      setName(existing.name);
      setDesc(existing.description ?? '');
      setItems(existing.items ?? []);
    }
  }, [existing]);

  const filteredRules = (allRules ?? []).filter(r =>
    !ruleSearch || r.title.toLowerCase().includes(ruleSearch.toLowerCase()) ||
    r.wazuh_rule_id.includes(ruleSearch)
  ).slice(0, 20);

  function selectRule(r: Rule) {
    setSelectedRule(r); setRuleSearch(r.title); setShowDrop(false);
  }

  function addItem() {
    if (!selectedRule || !selectedTarget) return;
    setItems(prev => [...prev, { rule_id: selectedRule.id, target_id: selectedTarget }]);
    setSelectedRule(null); setRuleSearch(''); setSelectedTarget(null);
  }

  function removeItem(i: number) {
    setItems(prev => prev.filter((_, idx) => idx !== i));
  }

  function getRuleLabel(ruleId: number | null) {
    if (!ruleId) return '—';
    const r = (allRules ?? []).find(r => r.id === ruleId);
    return r ? `${r.wazuh_rule_id} — ${r.title}` : `Rule #${ruleId}`;
  }

  function getTargetLabel(targetId: number) {
    return (allTargets ?? []).find(t => t.id === targetId)?.name ?? `Target #${targetId}`;
  }

  async function save() {
    if (!name.trim()) return;
    setSaving(true); setMsg(null);
    try {
      await createCampaign({ name, description: desc, items });
      setMsg({ type: 'ok', text: 'Campaign created!' });
      setTimeout(() => nav(-1), 1200);
    } catch (e: any) {
      setMsg({ type: 'err', text: e.message });
    } finally { setSaving(false); }
  }

  async function launch() {
    if (!existing) return;
    setLaunching(true); setMsg(null);
    try {
      const res = await launchCampaign(existing.id);
      setMsg({ type: 'ok', text: res.message ?? 'Launched!' });
    } catch (e: any) {
      setMsg({ type: 'err', text: e.message });
    } finally { setLaunching(false); }
  }

  return (
    <PageShell
      title={isNew ? 'New Campaign' : `Campaign: ${existing?.name ?? '…'}`}
      actions={<Btn variant="secondary" size="sm" onClick={() => nav(-1)}>← Back</Btn>}
    >
      <div style={{ maxWidth: 720, display: 'flex', flexDirection: 'column', gap: 16 }}>

        {msg && (
          <div style={{
            padding: '8px 14px', borderRadius: 'var(--radius-md)', fontSize: 12,
            background: msg.type === 'ok'
              ? 'color-mix(in srgb, var(--tlp-green) 10%, transparent)'
              : 'color-mix(in srgb, var(--tlp-red) 10%, transparent)',
            border: `1px solid ${msg.type === 'ok' ? 'color-mix(in srgb, var(--tlp-green) 30%, transparent)' : 'color-mix(in srgb, var(--tlp-red) 30%, transparent)'}`,
            color: msg.type === 'ok' ? 'var(--tlp-green)' : 'var(--tlp-red)',
          }}>{msg.text}</div>
        )}

        {/* basic info */}
        <Card style={{ padding: 20 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Campaign Name *
              </label>
              <Input value={name} onChange={setName} placeholder="e.g. Q2 Red Team Exercise"
                style={{ width: '100%' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Description
              </label>
              <textarea value={desc} onChange={e => setDesc(e.target.value)}
                rows={3} placeholder="Campaign objective…"
                style={{
                  width: '100%', background: 'var(--surface-2)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)', padding: '6px 10px',
                  color: 'var(--text-primary)', fontSize: 12, outline: 'none', resize: 'vertical',
                }}
              />
            </div>
          </div>
        </Card>

        {/* items */}
        <Card style={{ padding: 20 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 12 }}>
            Campaign Items ({items.length})
          </div>

          {/* existing items */}
          {items.length > 0 && (
            <DataTable style={{ marginBottom: 16 }}>
              <thead><tr><Th>Rule</Th><Th>Target</Th><Th></Th></tr></thead>
              <tbody>
                {items.map((item, i) => (
                  <tr key={i}>
                    <Td>
                      <span style={{ color: 'var(--brand-hex)', fontSize: 11 }}>
                        <MonoText>{getRuleLabel(item.rule_id)}</MonoText>
                      </span>
                    </Td>
                    <Td style={{ color: 'var(--text-secondary)' }}>{getTargetLabel(item.target_id)}</Td>
                    <Td>
                      <button onClick={() => removeItem(i)} style={{
                        background: 'none', border: 'none', color: 'var(--tlp-red)',
                        cursor: 'pointer', fontSize: 13,
                      }}>✕</button>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          )}

          {/* add rule */}
          {isNew && (
            <div style={{ background: 'var(--surface-1)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 14 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10 }}>
                Add Rule
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {/* searchable rule input */}
                <div>
                  <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Rule</label>
                  <div style={{ position: 'relative' }}>
                    <Input
                      value={ruleSearch} onChange={v => { setRuleSearch(v); setSelectedRule(null); setShowDrop(true); }}
                      placeholder="Search rules…"
                      style={{ width: '100%' }}
                    />
                    {showDrop && filteredRules.length > 0 && (
                      <div style={{
                        position: 'absolute', zIndex: 20, width: '100%', top: '100%', marginTop: 2,
                        background: 'var(--surface-2)', border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-md)', maxHeight: 180, overflowY: 'auto',
                        boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
                      }} className="scrollbar-thin">
                        {filteredRules.map(r => (
                          <div key={r.id}
                            onMouseDown={() => selectRule(r)}
                            style={{
                              padding: '7px 10px', cursor: 'pointer', fontSize: 12,
                              color: 'var(--text-primary)', borderBottom: '1px solid var(--border-subtle)',
                            }}
                            onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.background = 'var(--surface-3)'; }}
                            onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = 'transparent'; }}
                          >
                            <span style={{ color: 'var(--text-muted)', fontFamily: 'monospace', fontSize: 11 }}>{r.wazuh_rule_id}</span>
                            {' — '}{r.title}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* target select */}
                <div>
                  <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Target</label>
                  <select value={selectedTarget ?? ''} onChange={e => setSelectedTarget(Number(e.target.value) || null)}
                    style={{
                      width: '100%', background: 'var(--surface-2)', border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-md)', padding: '6px 10px',
                      color: 'var(--text-primary)', fontSize: 12, outline: 'none',
                    }}>
                    <option value="">— Select Target —</option>
                    {(allTargets ?? []).map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <Btn
                variant="ghost" size="sm" style={{ marginTop: 10 }}
                onClick={addItem} disabled={!selectedRule || !selectedTarget}
              >
                + Add to Campaign
              </Btn>
            </div>
          )}
        </Card>

        {/* actions */}
        <div style={{ display: 'flex', gap: 10 }}>
          {isNew && (
            <Btn variant="primary" onClick={save} disabled={saving || !name.trim() || items.length === 0}>
              {saving ? 'Saving…' : 'Create Campaign'}
            </Btn>
          )}
          {!isNew && existing?.status === 'draft' && (
            <Btn variant="primary" onClick={launch} disabled={launching}>
              {launching ? 'Launching…' : '🚀 Launch Campaign'}
            </Btn>
          )}
          <Btn variant="secondary" onClick={() => nav(-1)}>Cancel</Btn>
        </div>

      </div>
    </PageShell>
  );
}
