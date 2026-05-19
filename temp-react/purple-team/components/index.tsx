import type { CSSProperties, ReactNode } from 'react';
import type { RunStatus, TestabilityStatus } from '../types';

// ── colour maps ───────────────────────────────────────────────────────────────
const RUN_STATUS_COLOR: Record<string, string> = {
  DETECTED:                  'var(--tlp-green)',
  PARTIAL:                   'var(--tlp-amber)',
  MISSED:                    'var(--tlp-red)',
  EXECUTION_FAILED:          'var(--tlp-red)',
  REJECTED_BY_SAFETY_FILTER: 'var(--tlp-red)',
  RUNNING:                   'var(--signal-live)',
  PENDING:                   'var(--signal-dim)',
  ENV_NOT_COMPATIBLE:        '#9333ea',
  NOT_TESTABLE_AUTOMATICALLY:'#9333ea',
};

const TESTABILITY_COLOR: Record<string, string> = {
  automatable:              'var(--tlp-green)',
  partially_automatable:    'var(--tlp-amber)',
  not_automatable:          'var(--tlp-red)',
  pending:                  'var(--signal-dim)',
};

const HEALTH_COLOR: Record<string, string> = {
  Green: 'var(--tlp-green)',
  Amber: 'var(--tlp-amber)',
  Red:   'var(--tlp-red)',
};

// ── StatusBadge ───────────────────────────────────────────────────────────────
export function StatusBadge({ status }: { status: RunStatus | string }) {
  const color = RUN_STATUS_COLOR[status] ?? 'var(--signal-dim)';
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '2px 8px', borderRadius: 99, fontSize: 11, fontWeight: 600,
      background: `color-mix(in srgb, ${color} 15%, transparent)`,
      border: `1px solid color-mix(in srgb, ${color} 40%, transparent)`,
      color,
    }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: color, flexShrink: 0 }} />
      {status.replace(/_/g, ' ')}
    </span>
  );
}

// ── TestabilityBadge ──────────────────────────────────────────────────────────
export function TestabilityBadge({ status }: { status: TestabilityStatus | string }) {
  const color = TESTABILITY_COLOR[status] ?? 'var(--signal-dim)';
  const label = status.replace(/_/g, ' ');
  return (
    <span style={{
      display: 'inline-block', padding: '2px 8px', borderRadius: 99,
      fontSize: 11, fontWeight: 500, whiteSpace: 'nowrap',
      background: `color-mix(in srgb, ${color} 12%, transparent)`,
      border: `1px solid color-mix(in srgb, ${color} 35%, transparent)`,
      color,
    }}>
      {label}
    </span>
  );
}

// ── HealthBadge ───────────────────────────────────────────────────────────────
export function HealthBadge({ status }: { status: string }) {
  const color = HEALTH_COLOR[status] ?? 'var(--signal-dim)';
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '3px 10px', borderRadius: 99, fontSize: 12, fontWeight: 700,
      background: `color-mix(in srgb, ${color} 15%, transparent)`,
      border: `1px solid color-mix(in srgb, ${color} 40%, transparent)`,
      color,
    }}>
      <span className="pulse-live" style={{ background: color }} />
      {status}
    </span>
  );
}

// ── DetectionRateBar ──────────────────────────────────────────────────────────
export function DetectionRateBar({ rate }: { rate: number | null }) {
  if (rate === null) return <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>—</span>;
  const color = rate >= 80 ? 'var(--tlp-green)' : rate >= 50 ? 'var(--tlp-amber)' : 'var(--tlp-red)';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 100 }}>
      <div style={{ flex: 1, height: 4, background: 'var(--surface-4)', borderRadius: 99 }}>
        <div style={{ width: `${rate}%`, height: '100%', background: color, borderRadius: 99, transition: 'width 0.4s' }} />
      </div>
      <span style={{ fontSize: 11, color, fontWeight: 600, minWidth: 32 }}>{rate.toFixed(1)}%</span>
    </div>
  );
}

// ── PageShell ─────────────────────────────────────────────────────────────────
export function PageShell({
  title, subtitle, actions, children,
}: {
  title: string; subtitle?: string; actions?: ReactNode; children: ReactNode;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      <div style={{
        padding: '16px 24px',
        background: 'var(--surface-1)',
        borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexShrink: 0, gap: 16,
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
            {title}
          </h1>
          {subtitle && <p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--text-muted)' }}>{subtitle}</p>}
        </div>
        {actions && <div style={{ display: 'flex', gap: 8 }}>{actions}</div>}
      </div>
      <div style={{ flex: 1, overflow: 'auto', padding: 24 }} className="scrollbar-thin">
        {children}
      </div>
    </div>
  );
}

// ── Card ──────────────────────────────────────────────────────────────────────
export function Card({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{
      background: 'var(--surface-2)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      ...style,
    }}>
      {children}
    </div>
  );
}

// ── StatCard ──────────────────────────────────────────────────────────────────
export function StatCard({ label, value, sub, color }: { label: string; value: ReactNode; sub?: string; color?: string }) {
  return (
    <Card style={{ padding: '16px 20px' }}>
      <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>
        {label}
      </div>
      <div style={{ fontSize: 26, fontWeight: 700, color: color ?? 'var(--text-primary)', lineHeight: 1.1 }}>
        {value}
      </div>
      {sub && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{sub}</div>}
    </Card>
  );
}

// ── Btn ───────────────────────────────────────────────────────────────────────
export function Btn({
  children, onClick, variant = 'primary', size = 'md', disabled, type = 'button', style,
}: {
  children: ReactNode; onClick?: () => void; variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md'; disabled?: boolean; type?: 'button' | 'submit'; style?: CSSProperties;
}) {
  const bg: Record<string, string> = {
    primary:   'var(--brand-hex)', secondary: 'var(--surface-3)',
    danger:    'var(--tlp-red)',   ghost:     'transparent',
  };
  const col: Record<string, string> = {
    primary: '#fff', secondary: 'var(--text-primary)',
    danger:  '#fff', ghost:     'var(--text-secondary)',
  };
  const pad = size === 'sm' ? '4px 10px' : '6px 14px';
  return (
    <button type={type} onClick={onClick} disabled={disabled} style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: pad, borderRadius: 'var(--radius-md)',
      background: disabled ? 'var(--surface-3)' : bg[variant],
      color: disabled ? 'var(--text-disabled)' : col[variant],
      border: variant === 'ghost' || variant === 'secondary' ? '1px solid var(--border)' : 'none',
      fontSize: size === 'sm' ? 11 : 12, fontWeight: 500,
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.6 : 1, transition: 'opacity 120ms, background 120ms',
      ...style,
    }}>
      {children}
    </button>
  );
}

// ── Input ─────────────────────────────────────────────────────────────────────
export function Input({ value, onChange, placeholder, type = 'text', style }: {
  value: string; onChange: (v: string) => void; placeholder?: string; type?: string; style?: CSSProperties;
}) {
  return (
    <input
      type={type} value={value} placeholder={placeholder}
      onChange={e => onChange(e.target.value)}
      style={{
        background: 'var(--surface-2)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-md)', padding: '6px 10px',
        color: 'var(--text-primary)', fontSize: 12, outline: 'none',
        ...style,
      }}
    />
  );
}

// ── Select ────────────────────────────────────────────────────────────────────
export function Select({ value, onChange, options, style }: {
  value: string; onChange: (v: string) => void;
  options: Array<{ value: string; label: string }>; style?: CSSProperties;
}) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)} style={{
      background: 'var(--surface-2)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius-md)', padding: '6px 10px',
      color: 'var(--text-primary)', fontSize: 12, outline: 'none', cursor: 'pointer',
      ...style,
    }}>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

// ── Table ─────────────────────────────────────────────────────────────────────
export function Th({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <th style={{
      padding: '8px 12px', textAlign: 'left', fontSize: 11, fontWeight: 600,
      color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em',
      borderBottom: '1px solid var(--border)', background: 'var(--surface-1)',
      whiteSpace: 'nowrap', ...style,
    }}>
      {children}
    </th>
  );
}

export function Td({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <td style={{
      padding: '10px 12px', fontSize: 12, color: 'var(--text-primary)',
      borderBottom: '1px solid var(--border-subtle)', verticalAlign: 'middle', ...style,
    }}>
      {children}
    </td>
  );
}

export function Tr({ children, onClick, href }: { children: ReactNode; onClick?: () => void; href?: string }) {
  return (
    <tr onClick={onClick} style={{
      cursor: onClick ? 'pointer' : 'default',
      transition: 'background 100ms',
    }}
      onMouseEnter={e => { (e.currentTarget as HTMLTableRowElement).style.background = 'var(--surface-3)'; }}
      onMouseLeave={e => { (e.currentTarget as HTMLTableRowElement).style.background = 'transparent'; }}
    >
      {children}
    </tr>
  );
}

// ── DataTable ─────────────────────────────────────────────────────────────────
export function DataTable({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{
      background: 'var(--surface-2)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)', overflow: 'hidden', ...style,
    }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        {children}
      </table>
    </div>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
export function SkeletonRows({ cols, rows = 6 }: { cols: number; rows?: number }) {
  return (
    <tbody>
      {Array.from({ length: rows }).map((_, i) => (
        <tr key={i}>
          {Array.from({ length: cols }).map((_, j) => (
            <td key={j} style={{ padding: '10px 12px' }}>
              <div className="skeleton" style={{ height: 12, borderRadius: 4, width: `${60 + (j * 15) % 40}%` }} />
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );
}

export function SkeletonCards({ count = 4 }: { count?: number }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton" style={{ height: 80, borderRadius: 8 }} />
      ))}
    </div>
  );
}

// ── EmptyState ────────────────────────────────────────────────────────────────
export function EmptyState({ title, sub }: { title: string; sub?: string }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', padding: '48px 24px', gap: 8,
    }}>
      <div style={{ fontSize: 32, opacity: 0.3 }}>⬡</div>
      <p style={{ margin: 0, fontSize: 14, color: 'var(--text-secondary)', fontWeight: 500 }}>{title}</p>
      {sub && <p style={{ margin: 0, fontSize: 12, color: 'var(--text-muted)' }}>{sub}</p>}
    </div>
  );
}

// ── ErrorBanner ───────────────────────────────────────────────────────────────
export function ErrorBanner({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div style={{
      padding: '10px 14px', background: 'color-mix(in srgb, var(--tlp-red) 10%, transparent)',
      border: '1px solid color-mix(in srgb, var(--tlp-red) 30%, transparent)',
      borderRadius: 'var(--radius-md)', color: 'var(--tlp-red)', fontSize: 12,
      display: 'flex', alignItems: 'center', gap: 8,
    }}>
      <span style={{ flex: 1 }}>{message}</span>
      {onRetry && <Btn variant="secondary" size="sm" onClick={onRetry}>Retry</Btn>}
    </div>
  );
}

// ── MonoText ──────────────────────────────────────────────────────────────────
export function MonoText({ children }: { children: ReactNode }) {
  return (
    <span style={{ fontFamily: '"JetBrains Mono Variable", monospace', fontSize: 11 }}>
      {children}
    </span>
  );
}

// ── helpers ───────────────────────────────────────────────────────────────────
export function fmtDate(s: string | null | undefined): string {
  if (!s) return '—';
  return new Date(s).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export function fmtDuration(startedAt: string, endedAt: string | null): string {
  if (!endedAt) return 'In progress';
  const secs = Math.floor((new Date(endedAt).getTime() - new Date(startedAt).getTime()) / 1000);
  return secs < 60 ? `${secs}s` : `${Math.floor(secs / 60)}m ${secs % 60}s`;
}
