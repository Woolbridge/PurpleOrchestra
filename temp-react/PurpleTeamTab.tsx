/**
 * PurpleTeamTab — HiveCore Decision Center integration
 *
 * Embeds the Purple Team Platform (Angular app) as a full-height iframe tab.
 * Sub-nav mirrors the Angular routes; clicking a tab updates the iframe src.
 * No changes required to the Angular app or its backend.
 *
 * ── Sidebar registration ─────────────────────────────────────────────────────
 * Add to your nav config (alongside soc-reports, platform, etc.):
 *
 *   {
 *     key: "purple-team",
 *     title: "Purple Team",
 *     links: [{ to: "/purple-team", label: "Purple Team Platform" }],
 *   }
 *
 * ── Route registration ───────────────────────────────────────────────────────
 *   <Route path="/purple-team" element={<PurpleTeamTab baseUrl="http://51.210.44.54" />} />
 *
 * ── Env var (optional, overridden by the baseUrl prop) ───────────────────────
 *   VITE_PURPLE_TEAM_URL=http://51.210.44.54          (Vite)
 *   NEXT_PUBLIC_PURPLE_TEAM_URL=http://51.210.44.54   (Next.js)
 *
 * ── nginx note ───────────────────────────────────────────────────────────────
 * If the iframe shows a blank page, nginx may be sending X-Frame-Options: SAMEORIGIN.
 * Add to the Purple Team nginx server block:
 *   add_header X-Frame-Options "ALLOWALL";
 *   add_header Content-Security-Policy "frame-ancestors *;";
 *
 * Zero external deps beyond React.
 */

// Remove 'use client' if not using Next.js App Router
'use client';

import {
  useState,
  useRef,
  useCallback,
  useEffect,
  type CSSProperties,
} from 'react';

// ── nav items (mirrors Angular app routes) ────────────────────────────────────
const NAV_ITEMS = [
  { id: 'dashboard',    label: 'Dashboard',      path: '/dashboard'    },
  { id: 'targets',      label: 'Targets',         path: '/targets'      },
  { id: 'rules',        label: 'Rules',           path: '/rules'        },
  { id: 'runs',         label: 'Runs',            path: '/runs'         },
  { id: 'campaigns',    label: 'Campaigns',       path: '/campaigns'    },
  { id: 'kpis',         label: 'KPI Analytics',   path: '/kpis'         },
  { id: 'coverage',     label: "ATT&CK Coverage", path: '/coverage'     },
  { id: 'monitor',      label: 'Live Monitor',    path: '/monitor'      },
  { id: 'review-queue', label: 'Review Queue',    path: '/review-queue' },
  { id: 'orchestrator', label: 'Orchestrator',    path: '/orchestrator' },
] as const;

type NavId = (typeof NAV_ITEMS)[number]['id'];

// ── env resolution ────────────────────────────────────────────────────────────
function resolveEnvUrl(): string {
  try {
    // @ts-ignore — Vite
    return import.meta.env?.VITE_PURPLE_TEAM_URL ?? '';
  } catch {
    return (
      (typeof process !== 'undefined' &&
        process.env?.NEXT_PUBLIC_PURPLE_TEAM_URL) ||
      ''
    );
  }
}

// ── icons (inline SVG, no icon-lib dep) ───────────────────────────────────────
const IconShield = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="var(--brand-hex)" strokeWidth="2"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

const IconRefresh = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
    <path d="M21 3v5h-5" />
    <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
    <path d="M8 16H3v5" />
  </svg>
);

const IconExternal = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

const IconAlert = () => (
  <svg width="36" height="36" viewBox="0 0 24 24" fill="none"
    stroke="var(--tlp-red)" strokeWidth="1.5"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

// ── component ─────────────────────────────────────────────────────────────────
export interface PurpleTeamTabProps {
  /** Base URL of the Purple Team Platform deployment. Falls back to env var then localhost. */
  baseUrl?: string;
}

export function PurpleTeamTab({ baseUrl }: PurpleTeamTabProps) {
  const base = (baseUrl ?? resolveEnvUrl() ?? 'http://localhost:4200').replace(/\/$/, '');

  const [activeId, setActiveId]   = useState<NavId>('dashboard');
  const [loading,  setLoading]    = useState(true);
  const [healthy,  setHealthy]    = useState<boolean | null>(null);
  const iframeRef                  = useRef<HTMLIFrameElement>(null);

  const activeItem = NAV_ITEMS.find(n => n.id === activeId)!;
  const iframeSrc  = `${base}${activeItem.path}`;

  // ── health probe (hits /health on mount and base URL change) ─────────────
  useEffect(() => {
    let alive = true;
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 5000);

    fetch(`${base}/health`, { signal: ctrl.signal })
      .then(r => { if (alive) setHealthy(r.ok); })
      .catch(() => { if (alive) setHealthy(false); })
      .finally(() => clearTimeout(timeout));

    return () => { alive = false; ctrl.abort(); };
  }, [base]);

  const handleLoad = useCallback(() => setLoading(false), []);

  const handleNavClick = useCallback((id: NavId) => {
    setActiveId(id);
    setLoading(true);
  }, []);

  const refresh = useCallback(() => {
    setLoading(true);
    if (iframeRef.current) {
      // Force reload by toggling src
      const current = iframeRef.current.src;
      iframeRef.current.src = '';
      requestAnimationFrame(() => {
        if (iframeRef.current) iframeRef.current.src = current;
      });
    }
  }, []);

  return (
    <div style={css.root}>

      {/* ── header ──────────────────────────────────────────────────────── */}
      <header style={css.header}>
        <div style={css.headerLeft}>
          <IconShield />
          <span style={css.headerTitle}>Purple Team Platform</span>
          <span style={css.headerDivider} />
          <span style={css.headerSub}>AI-Orchestrated Security Testing</span>
        </div>

        <div style={css.headerRight}>
          {/* health badge */}
          <div style={css.statusChip}>
            <span
              className={healthy === true ? 'pulse-live' : undefined}
              style={{
                ...css.statusDot,
                background:
                  healthy === null  ? 'var(--signal-dim)' :
                  healthy           ? 'var(--signal-ok)'  :
                                      'var(--tlp-red)',
              }}
            />
            <span style={css.statusLabel}>
              {healthy === null ? 'Probing…' : healthy ? 'Online' : 'Unreachable'}
            </span>
          </div>

          {/* refresh */}
          <button onClick={refresh} style={css.iconBtn} title="Refresh"
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'var(--surface-3)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}>
            <IconRefresh />
          </button>

          {/* open in new tab */}
          <a href={iframeSrc} target="_blank" rel="noopener noreferrer"
            style={css.iconBtn} title="Open in new tab"
            onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.background = 'var(--surface-3)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.background = 'transparent'; }}>
            <IconExternal />
          </a>
        </div>
      </header>

      {/* ── sub-nav ─────────────────────────────────────────────────────── */}
      <nav style={css.subnav} className="scrollbar-hide" aria-label="Purple Team sections">
        <div style={css.subnavInner}>
          {NAV_ITEMS.map(item => {
            const isActive = item.id === activeId;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
                style={{
                  ...css.navBtn,
                  ...(isActive ? css.navBtnActive : {}),
                }}
                onMouseEnter={e => {
                  if (!isActive)
                    (e.currentTarget as HTMLButtonElement).style.background = 'var(--surface-3)';
                }}
                onMouseLeave={e => {
                  if (!isActive)
                    (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
                }}
              >
                {item.label}
                {isActive && <span style={css.navActiveBar} />}
              </button>
            );
          })}
        </div>
      </nav>

      {/* ── iframe area ─────────────────────────────────────────────────── */}
      <div style={css.body}>

        {/* skeleton overlay — visible while iframe loads */}
        {loading && healthy !== false && (
          <div style={css.skeletonOverlay}>
            <div style={css.skeletonRow}>
              <div className="skeleton" style={{ height: 28, width: 160, borderRadius: 6 }} />
              <div className="skeleton" style={{ height: 28, width: 80, borderRadius: 6 }} />
              <div className="skeleton" style={{ height: 28, width: 80, borderRadius: 6 }} />
            </div>
            <div style={css.skeletonGrid}>
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="skeleton" style={{ height: 88, borderRadius: 6 }} />
              ))}
            </div>
            <div className="skeleton" style={{ height: 180, borderRadius: 6, marginTop: 16 }} />
          </div>
        )}

        {/* error state */}
        {healthy === false && (
          <div style={css.errorWrap}>
            <IconAlert />
            <p style={css.errorTitle}>Purple Team Platform unreachable</p>
            <code style={css.errorUrl}>{base}</code>
            <p style={css.errorHint}>
              Check that the service is running and the <code>baseUrl</code> prop is correct.
            </p>
            <button
              onClick={refresh}
              style={css.retryBtn}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'var(--surface-3)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'var(--surface-2)'; }}
            >
              Retry connection
            </button>
          </div>
        )}

        {/* iframe — hidden until loaded, not rendered when unreachable */}
        {healthy !== false && (
          <iframe
            ref={iframeRef}
            src={iframeSrc}
            title={`Purple Team — ${activeItem.label}`}
            style={{
              ...css.iframe,
              opacity: loading ? 0 : 1,
            }}
            onLoad={handleLoad}
            allow="same-origin"
          />
        )}
      </div>
    </div>
  );
}

// ── static styles (uses HiveCore CSS custom properties) ──────────────────────
const css: Record<string, CSSProperties> = {
  root: {
    display:        'flex',
    flexDirection:  'column',
    height:         '100%',
    minHeight:      0,
    background:     'var(--surface-0)',
    overflow:       'hidden',
  },

  // header
  header: {
    display:        'flex',
    alignItems:     'center',
    justifyContent: 'space-between',
    padding:        '0 20px',
    height:         48,
    background:     'var(--surface-1)',
    borderBottom:   '1px solid var(--border)',
    flexShrink:     0,
    gap:            12,
  },
  headerLeft: {
    display:    'flex',
    alignItems: 'center',
    gap:        10,
    minWidth:   0,
  },
  headerTitle: {
    fontSize:      13,
    fontWeight:    600,
    color:         'var(--text-primary)',
    letterSpacing: '-0.01em',
    whiteSpace:    'nowrap',
  },
  headerDivider: {
    width:      1,
    height:     14,
    background: 'var(--border)',
    flexShrink: 0,
  },
  headerSub: {
    fontSize:   11,
    color:      'var(--text-muted)',
    whiteSpace: 'nowrap',
    overflow:   'hidden',
    textOverflow:'ellipsis',
  },
  headerRight: {
    display:    'flex',
    alignItems: 'center',
    gap:        6,
    flexShrink: 0,
  },

  // status chip
  statusChip: {
    display:      'flex',
    alignItems:   'center',
    gap:          5,
    padding:      '3px 8px',
    background:   'var(--surface-2)',
    border:       '1px solid var(--border)',
    borderRadius: 99,
  },
  statusDot: {
    width:        6,
    height:       6,
    borderRadius: '50%',
    display:      'inline-block',
    flexShrink:   0,
  },
  statusLabel: {
    fontSize:   11,
    color:      'var(--text-secondary)',
    fontWeight: 500,
  },

  // icon buttons
  iconBtn: {
    display:         'flex',
    alignItems:      'center',
    justifyContent:  'center',
    width:           28,
    height:          28,
    background:      'transparent',
    border:          '1px solid var(--border)',
    borderRadius:    'var(--radius-md)',
    color:           'var(--text-secondary)',
    cursor:          'pointer',
    transition:      'background var(--duration-fast)',
    textDecoration:  'none',
    flexShrink:      0,
  },

  // sub-nav
  subnav: {
    background:   'var(--surface-1)',
    borderBottom: '1px solid var(--border)',
    flexShrink:   0,
    overflowX:    'auto',
  },
  subnavInner: {
    display:   'flex',
    gap:       2,
    padding:   '5px 12px',
    minWidth:  'max-content',
  },
  navBtn: {
    position:       'relative',
    padding:        '5px 11px',
    background:     'transparent',
    border:         'none',
    borderRadius:   'var(--radius-md)',
    color:          'var(--text-secondary)',
    fontSize:       12,
    fontWeight:     500,
    cursor:         'pointer',
    whiteSpace:     'nowrap',
    transition:     'background var(--duration-fast), color var(--duration-fast)',
    lineHeight:     1.4,
  },
  navBtnActive: {
    background: 'rgb(var(--brand) / 0.10)',
    color:      'var(--brand-hex)',
  },
  navActiveBar: {
    position:    'absolute',
    bottom:      -6,
    left:        8,
    right:       8,
    height:      2,
    background:  'var(--brand-hex)',
    borderRadius: 99,
  },

  // body / iframe area
  body: {
    flex:     1,
    position: 'relative',
    minHeight: 0,
    overflow: 'hidden',
  },
  iframe: {
    width:      '100%',
    height:     '100%',
    border:     'none',
    display:    'block',
    transition: 'opacity var(--duration-base)',
  },

  // skeleton
  skeletonOverlay: {
    position:   'absolute',
    inset:      0,
    background: 'var(--surface-0)',
    padding:    20,
    zIndex:     10,
    display:    'flex',
    flexDirection:'column',
    gap:        0,
  },
  skeletonRow: {
    display: 'flex',
    gap:     10,
    marginBottom: 20,
  },
  skeletonGrid: {
    display:             'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap:                 12,
  },

  // error
  errorWrap: {
    position:       'absolute',
    inset:          0,
    display:        'flex',
    flexDirection:  'column',
    alignItems:     'center',
    justifyContent: 'center',
    gap:            10,
    padding:        32,
    background:     'var(--surface-0)',
  },
  errorTitle: {
    margin:     0,
    fontSize:   14,
    fontWeight: 500,
    color:      'var(--text-primary)',
  },
  errorUrl: {
    margin:      0,
    fontSize:    11,
    color:       'var(--text-muted)',
    fontFamily:  '"JetBrains Mono Variable", monospace',
    background:  'var(--surface-2)',
    padding:     '2px 8px',
    borderRadius:'var(--radius-sm)',
  },
  errorHint: {
    margin:     0,
    fontSize:   12,
    color:      'var(--text-muted)',
    textAlign:  'center',
    maxWidth:   320,
  },
  retryBtn: {
    marginTop:    8,
    padding:      '6px 18px',
    background:   'var(--surface-2)',
    border:       '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    color:        'var(--text-primary)',
    fontSize:     12,
    fontWeight:   500,
    cursor:       'pointer',
    transition:   'background var(--duration-fast)',
  },
};
