import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getStats, getSubmissions, deleteSubmission,
  clearSubmissions, getPromptLogs, exportCSV, health,
} from '../api';
import { useToast } from '../context/ToastContext';
import {
  LogoIcon, MenuI, GridI, UsersI, LogsI, SettingsI, ExitI,
  SearchI, DownI, TrashI, ViewI, CloseX,
} from '../components/Icons';
import './AdminPage.css';

const AVATAR_COLORS = ['#c8461e','#2d7a4f','#3090e0','#8b5cf6','#f0a030','#0d8080'];
const LOG_TAG = { Design: 'tag-info', 'UI/UX': 'tag-accent', Logic: 'tag-warn', Data: 'tag-warn', System: 'tag-success' };

function avatarColor(name) {
  let h = 0;
  for (const c of (name || '')) h = c.charCodeAt(0) + ((h << 5) - h);
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length];
}
function initials(f, l) {
  return ((f || '')[0] || '').toUpperCase() + ((l || '')[0] || '').toUpperCase();
}
function fmtDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    + ' ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

export default function AdminPage() {
  const navigate  = useNavigate();
  const toast     = useToast();

  const [subs,         setSubs]         = useState([]);
  const [stats,        setStats]        = useState(null);
  const [logs,         setLogs]         = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [apiOnline,    setApiOnline]    = useState(null);
  const [selected,     setSelected]     = useState(null);
  const [deleting,     setDeleting]     = useState(null);
  const [sidebarOpen,  setSidebarOpen]  = useState(false);
  const [search,       setSearch]       = useState('');
  const [countryF,     setCountryF]     = useState('');

  // derive unique countries from current data for the filter dropdown
  const countries = [...new Set(subs.map(s => s.country).filter(Boolean))];

  // ── Data loading ──────────────────────────────────────
  const loadAll = useCallback(async () => {
    setLoading(true);
    setStatsLoading(true);
    try {
      await health();
      setApiOnline(true);
      const [subsData, statsData, logsData] = await Promise.all([
        getSubmissions({ search, country: countryF }),
        getStats(),
        getPromptLogs(),
      ]);
      setSubs(subsData);
      setStats(statsData);
      setLogs(logsData);
    } catch (err) {
      setApiOnline(false);
      toast(err.message || 'Failed to reach the API', 'error');
    } finally {
      setLoading(false);
      setStatsLoading(false);
    }
  }, [search, countryF, toast]);

  useEffect(() => { loadAll(); }, [loadAll]);

  // ── Actions ───────────────────────────────────────────
  async function handleDelete(id, e) {
    e.stopPropagation();
    if (!window.confirm('Delete this submission?')) return;
    setDeleting(id);
    try {
      await deleteSubmission(id);
      toast('Submission deleted', 'success');
      loadAll();
    } catch (err) {
      toast(err.message || 'Delete failed', 'error');
    } finally {
      setDeleting(null);
    }
  }

  async function handleClearAll() {
    if (!window.confirm('Delete ALL submissions? This cannot be undone.')) return;
    try {
      await clearSubmissions();
      toast('All submissions cleared', 'success');
      loadAll();
    } catch (err) {
      toast(err.message || 'Failed to clear', 'error');
    }
  }

  function handleExport() {
    if (!subs.length) { toast('No data to export', 'error'); return; }
    exportCSV();
    toast('CSV download started', 'success');
  }

  // ── Render ────────────────────────────────────────────
  return (
    <div className="ad-shell">
      {sidebarOpen && <div className="ad-sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={`ad-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="ad-brand">
          <div className="brand-mark"><LogoIcon /></div>
          <div>
            <div className="ad-brand-name">Nexus</div>
            <div className="ad-brand-sub">Admin Console</div>
          </div>
        </div>

        <nav className="ad-nav">
          <div className="ad-nav-sect">Overview</div>
          <div className="ad-nav-item active"><GridI /> Dashboard</div>

          <div className="ad-nav-sect">Data</div>
          <div className="ad-nav-item"><UsersI /> Submissions</div>
          <div className="ad-nav-item"><LogsI /> Prompt Logs</div>

          <div className="ad-nav-sect">System</div>
          <div className="ad-nav-item"><SettingsI /> Settings</div>
          <div className="ad-nav-item" onClick={() => navigate('/onboard')}><ExitI /> View Form</div>
        </nav>

        <div className="ad-sidebar-footer">Nexus Admin v1.0<br />© 2025 Nexus Platform</div>
      </aside>

      {/* Main */}
      <div className="ad-main">
        {/* Topbar */}
        <header className="ad-topbar">
          <div className="ad-topbar-left">
            <button className="mobile-menu-btn" onClick={() => setSidebarOpen(s => !s)}><MenuI /></button>
            <span className="ad-breadcrumb">Admin / <strong>Dashboard</strong></span>
            {apiOnline !== null && (
              <div className={`api-status ${apiOnline ? 'online' : 'offline'}`}>
                <div className="api-status-dot" />
                {apiOnline ? 'API Online' : 'API Offline'}
              </div>
            )}
          </div>
          <div className="ad-topbar-right">
            <button className="topbar-btn" onClick={handleExport} disabled={!subs.length}>
              <DownI /> Export CSV
            </button>
            <button className="topbar-btn danger" onClick={handleClearAll} disabled={!subs.length}>
              <TrashI /> Clear All
            </button>
            <div className="ad-avatar">AD</div>
          </div>
        </header>

        <div className="ad-content">
          {/* Stats */}
          <StatGrid stats={stats} loading={statsLoading} />

          {/* Toolbar */}
          <div className="table-toolbar">
            <div className="toolbar-left">
              <span className="sect-heading">Submissions</span>
              <span className="badge">{loading ? '…' : subs.length}</span>
            </div>
            <div className="toolbar-right">
              <div className="search-box">
                <SearchI />
                <input
                  placeholder="Search name or email…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              <select className="filter-sel" value={countryF} onChange={e => setCountryF(e.target.value)}>
                <option value="">All Countries</option>
                {countries.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="table-card">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Company</th>
                    <th>Country</th>
                    <th>Referral</th>
                    <th>Submitted</th>
                    <th>Ref ID</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    Array(4).fill(0).map((_, i) => (
                      <tr key={i}>
                        {Array(7).fill(0).map((_, j) => (
                          <td key={j}><div className="skeleton" style={{ height: 18, width: '80%' }} /></td>
                        ))}
                      </tr>
                    ))
                  ) : subs.length === 0 ? (
                    <tr>
                      <td colSpan={7}>
                        <div className="empty-state">
                          <div className="empty-icon">📭</div>
                          <div className="empty-title">No submissions yet</div>
                          <div className="empty-text">Complete the onboarding form to see data here.</div>
                          <button className="btn btn-primary" style={{ width: 'auto' }} onClick={() => navigate('/onboard')}>
                            Go to Onboarding Form →
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    subs.map((s, i) => {
                      const name  = [s.firstName, s.lastName].filter(Boolean).join(' ') || '—';
                      const color = avatarColor(name);
                      return (
                        <tr
                          key={s.id}
                          className="anim-fadeIn"
                          style={{ animationDelay: `${i * 0.04}s`, cursor: 'pointer' }}
                          onClick={() => setSelected(s)}
                        >
                          <td>
                            <div className="user-cell">
                              <div className="user-avatar" style={{ background: color }}>
                                {initials(s.firstName, s.lastName) || '?'}
                              </div>
                              <div>
                                <div className="user-name">{name}</div>
                                <div className="user-email">{s.email || '—'}</div>
                              </div>
                            </div>
                          </td>
                          <td>{s.company || '—'}</td>
                          <td><span className="tag tag-muted">{s.country || '—'}</span></td>
                          <td>
                            {s.referral
                              ? <span className="tag tag-info">{s.referral}</span>
                              : <span className="tag tag-muted">—</span>}
                          </td>
                          <td className="date-cell">{fmtDate(s.timestamp)}</td>
                          <td>
                            <span className="tag tag-success ref-tag">{s.referenceId || '—'}</span>
                          </td>
                          <td>
                            <div className="action-cell">
                              <button className="action-btn" onClick={e => { e.stopPropagation(); setSelected(s); }}>
                                <ViewI /> View
                              </button>
                              <button
                                className="action-btn danger"
                                onClick={e => handleDelete(s.id, e)}
                                disabled={deleting === s.id}
                              >
                                {deleting === s.id ? <span className="spinner dark" /> : <TrashI />}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Prompt Logs */}
          <PromptLogSection logs={logs} />
        </div>
      </div>

      {/* Detail Modal */}
      {selected && (
        <DetailModal sub={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}

/* ── Stat Grid ─────────────────────────────────────────── */
function StatGrid({ stats, loading }) {
  const cards = [
    { label: 'Total Submissions', value: stats?.total  ?? 0, meta: 'All time' },
    { label: 'This Week',         value: stats?.thisWeek ?? 0, meta: 'Last 7 days' },
    { label: 'Top Country',       value: stats?.topCountry  || '—', meta: 'Most common', small: true },
    { label: 'Top Referral',      value: stats?.topReferral || '—', meta: 'How users found us', small: true },
  ];
  return (
    <div className="stats-grid">
      {cards.map((c, i) => (
        <div key={i} className="stat-card anim-fadeUp" style={{ animationDelay: `${i * 0.07}s` }}>
          <div className="stat-label">{c.label}</div>
          {loading
            ? <div className="skeleton" style={{ height: 38, width: '60%', marginBottom: 6 }} />
            : <div className="stat-value" style={c.small ? { fontSize: '1.3rem', paddingTop: '0.3rem' } : {}}>{c.value}</div>
          }
          <div className="stat-meta">{c.meta}</div>
        </div>
      ))}
    </div>
  );
}

/* ── Prompt Log Section ────────────────────────────────── */
function PromptLogSection({ logs }) {
  return (
    <div className="log-section anim-fadeUp" style={{ animationDelay: '0.2s' }}>
      <div className="log-section-header">
        <span className="sect-heading">📋 Prompt Documentation Log</span>
        <span className="tag tag-info">{logs.length} Prompts</span>
      </div>
      {logs.map(l => (
        <div key={l.id} className="log-row">
          <div className="log-row-id">{l.id}</div>
          <div className="log-row-text">
            <strong>{l.title}</strong> — <span>{l.text}</span>
          </div>
          <div><span className={`tag ${LOG_TAG[l.category] || 'tag-muted'}`}>{l.category}</span></div>
        </div>
      ))}
    </div>
  );
}

/* ── Detail Modal ──────────────────────────────────────── */
function DetailModal({ sub, onClose }) {
  const name = [sub.firstName, sub.lastName].filter(Boolean).join(' ') || '—';

  const sections = [
    {
      title: 'Personal Information',
      fields: [
        ['Full Name', name],
        ['Email', sub.email],
        ['Phone', sub.phone],
        ['Date of Birth', sub.dob],
        ['Country', sub.country],
      ],
    },
    {
      title: 'Professional Details',
      fields: [
        ['Company', sub.company],
        ['Job Title', sub.jobTitle],
        ['Department', sub.department],
        ['Referral Source', sub.referral],
        ['Bio', sub.bio, true],
      ],
    },
    {
      title: 'Account',
      fields: [
        ['Username', sub.username, false, true],
        ['Timezone', sub.timezone],
        ['Primary Goal', sub.goals],
      ],
    },
    {
      title: 'Metadata',
      fields: [
        ['Reference ID', sub.referenceId, false, true],
        ['Submitted At', fmtDate(sub.timestamp)],
        ['Marketing Consent', sub.agreeMarketing ? 'Yes' : 'No'],
        ['Status', sub.status],
      ],
    },
  ];

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal anim-scaleIn">
        <div className="modal-header">
          <div className="modal-title">{name} — {sub.referenceId}</div>
          <button className="modal-close" onClick={onClose}><CloseX /></button>
        </div>
        <div className="modal-body">
          {sections.map(sec => (
            <div key={sec.title} className="modal-section">
              <div className="modal-section-title">{sec.title}</div>
              <div className="modal-grid">
                {sec.fields.filter(f => f[1]).map(([label, val, full, mono]) => (
                  <div key={label} style={full ? { gridColumn: '1 / -1' } : {}}>
                    <div className="mf-label">{label}</div>
                    <div className={`mf-value ${mono ? 'mono' : ''}`}>{val || '—'}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
