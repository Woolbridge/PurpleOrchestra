import { useState, useEffect, useRef, useCallback } from 'react';
import {
  listOrchestratorSessions, createOrchestratorSession, openOrchestratorWS,
} from '../api';
import { useApi } from '../hooks';
import {
  PageShell, Card, Btn, ErrorBanner, EmptyState, fmtDate,
} from '../components';
import type { OrchestratorMessage, OrchestratorSession } from '../types';

type StreamingMessage = OrchestratorMessage & { streaming?: boolean };

function MsgBubble({ msg }: { msg: StreamingMessage }) {
  const isUser = msg.role === 'user';
  return (
    <div style={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start', marginBottom: 10 }}>
      <div style={{
        maxWidth: '72%',
        padding: '8px 12px',
        borderRadius: isUser ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
        background: isUser
          ? 'color-mix(in srgb, var(--brand-hex) 20%, var(--surface-3))'
          : 'var(--surface-2)',
        border: `1px solid ${isUser ? 'color-mix(in srgb, var(--brand-hex) 35%, transparent)' : 'var(--border)'}`,
        fontSize: 13, color: 'var(--text-primary)',
        lineHeight: 1.5, whiteSpace: 'pre-wrap', wordBreak: 'break-word',
      }}>
        {msg.content}
        {msg.timestamp && (
          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4, textAlign: isUser ? 'right' : 'left' }}>
            {fmtDate(msg.timestamp)}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Orchestrator() {
  const { data: sessions, loading: sLoading, error: sError, reload: sReload } = useApi(listOrchestratorSessions);

  const [activeSession, setActiveSession]   = useState<OrchestratorSession | null>(null);
  const [messages, setMessages]             = useState<StreamingMessage[]>([]);
  const [input, setInput]                   = useState('');
  const [connected, setConnected]           = useState(false);
  const [wsError, setWsError]               = useState<string | null>(null);
  const [creating, setCreating]             = useState(false);
  const [streaming, setStreaming]           = useState(false);

  const wsRef     = useRef<WebSocket | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const inputRef  = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const connectSession = useCallback((session: OrchestratorSession) => {
    if (wsRef.current) wsRef.current.close();
    setActiveSession(session);
    setMessages(session.messages ?? []);
    setConnected(false);
    setWsError(null);

    const ws = openOrchestratorWS(session.id);
    wsRef.current = ws;

    ws.onopen  = () => setConnected(true);
    ws.onerror = () => setWsError('WebSocket connection failed');
    ws.onclose = () => setConnected(false);

    ws.onmessage = (evt) => {
      try {
        const data = JSON.parse(evt.data);
        if (data.type === 'chunk') {
          setStreaming(true);
          setMessages(prev => {
            const last = prev[prev.length - 1];
            if (last?.role === 'assistant' && last?.streaming) {
              return [...prev.slice(0, -1), { ...last, content: last.content + data.content }];
            }
            return [...prev, { role: 'assistant', content: data.content, streaming: true }];
          });
        } else if (data.type === 'done') {
          setStreaming(false);
          setMessages(prev => prev.map((m, i) =>
            i === prev.length - 1 && m.streaming
              ? { ...m, streaming: false, timestamp: data.timestamp }
              : m
          ));
        } else if (data.type === 'message') {
          setMessages(prev => [...prev, { role: 'assistant', content: data.content, timestamp: data.timestamp }]);
        } else if (data.type === 'error') {
          setWsError(data.message ?? 'AI error');
        }
      } catch {}
    };
  }, []);

  useEffect(() => () => { wsRef.current?.close(); }, []);

  async function handleCreateSession() {
    setCreating(true);
    try {
      const sess = await createOrchestratorSession();
      sReload();
      connectSession(sess);
    } catch (e: any) {
      setWsError(e.message);
    } finally { setCreating(false); }
  }

  function sendMessage() {
    if (!input.trim() || !wsRef.current || !connected) return;
    const content = input.trim();
    setMessages(prev => [...prev, { role: 'user', content, timestamp: new Date().toISOString() }]);
    wsRef.current.send(JSON.stringify({ type: 'message', content }));
    setInput('');
    inputRef.current?.focus();
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  }

  return (
    <PageShell
      title="Orchestrator"
      subtitle="AI-powered purple team assistant"
      actions={
        <Btn variant="primary" size="sm" onClick={handleCreateSession} disabled={creating}>
          {creating ? 'Creating…' : '+ New Session'}
        </Btn>
      }
    >
      {sError && <ErrorBanner message={sError} onRetry={sReload} />}

      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 16, height: 'calc(100vh - 180px)', minHeight: 480 }}>

        {/* session list */}
        <Card style={{ overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '10px 12px', borderBottom: '1px solid var(--border)', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Sessions
          </div>
          <div style={{ flex: 1, overflow: 'auto' }} className="scrollbar-thin">
            {sLoading ? (
              <div style={{ padding: 12, fontSize: 12, color: 'var(--text-muted)' }}>Loading…</div>
            ) : (sessions ?? []).length === 0 ? (
              <EmptyState title="No sessions" sub="Create one above" />
            ) : (
              (sessions ?? []).map(s => {
                const active = activeSession?.id === s.id;
                return (
                  <div
                    key={s.id}
                    onClick={() => connectSession(s)}
                    style={{
                      padding: '9px 12px', cursor: 'pointer', borderBottom: '1px solid var(--border-subtle)',
                      background: active ? 'color-mix(in srgb, var(--brand-hex) 10%, transparent)' : 'transparent',
                      borderLeft: active ? '3px solid var(--brand-hex)' : '3px solid transparent',
                    }}
                    onMouseEnter={e => { if (!active) (e.currentTarget as HTMLDivElement).style.background = 'var(--surface-2)'; }}
                    onMouseLeave={e => { if (!active) (e.currentTarget as HTMLDivElement).style.background = 'transparent'; }}
                  >
                    <div style={{
                      fontSize: 11, fontFamily: 'monospace',
                      color: active ? 'var(--brand-hex)' : 'var(--text-secondary)',
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>
                      {s.title || `${s.id.slice(0, 12)}…`}
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>
                      {fmtDate(s.created_at)} · {s.message_count} msg{s.message_count !== 1 ? 's' : ''}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>

        {/* chat area */}
        <Card style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ padding: '8px 14px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <span style={{
              display: 'inline-block', width: 8, height: 8, borderRadius: '50%',
              background: connected ? 'var(--tlp-green)' : 'var(--signal-dim)',
            }} />
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              {!activeSession ? 'No session selected' : connected ? 'Connected' : 'Connecting…'}
            </span>
            {wsError && <span style={{ fontSize: 11, color: 'var(--tlp-red)', marginLeft: 'auto' }}>{wsError}</span>}
          </div>

          <div style={{ flex: 1, overflow: 'auto', padding: '14px 16px' }} className="scrollbar-thin">
            {!activeSession ? (
              <EmptyState title="Select or create a session" sub="Use the panel on the left" />
            ) : messages.length === 0 ? (
              <EmptyState title="No messages yet" sub="Send a message to start" />
            ) : (
              <>
                {messages.map((m, i) => <MsgBubble key={i} msg={m} />)}
                {streaming && (
                  <div style={{ display: 'flex', gap: 4, padding: '4px 0' }}>
                    {[0, 1, 2].map(i => (
                      <span key={i} style={{
                        width: 6, height: 6, borderRadius: '50%', background: 'var(--brand-hex)',
                        animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`,
                      }} />
                    ))}
                  </div>
                )}
                <div ref={bottomRef} />
              </>
            )}
          </div>

          {activeSession && (
            <div style={{ padding: '10px 12px', borderTop: '1px solid var(--border)', display: 'flex', gap: 8, flexShrink: 0 }}>
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={2}
                placeholder={connected ? 'Ask the orchestrator… (Enter to send, Shift+Enter for newline)' : 'Waiting for connection…'}
                disabled={!connected}
                style={{
                  flex: 1, background: 'var(--surface-2)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)', padding: '7px 10px',
                  color: 'var(--text-primary)', fontSize: 13, outline: 'none',
                  resize: 'none', lineHeight: 1.5,
                  opacity: connected ? 1 : 0.5,
                }}
              />
              <Btn variant="primary" onClick={sendMessage} disabled={!connected || !input.trim()}>
                Send
              </Btn>
            </div>
          )}
        </Card>

      </div>
    </PageShell>
  );
}
