import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import { getMySessions } from '../services/api';
import { useToast } from '../context/ToastContext';
import { theme } from '../styles/theme';

const TABS = ['active', 'voting', 'closed'];

export default function SessionsListPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [sessions, setSessions] = useState([]);
  const [tab,      setTab]      = useState('active');
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        // 'active' maps to waiting+voting (not closed)
        const status = tab === 'active' ? undefined : tab;
        const res = await getMySessions(status);
        let list = res.data.sessions;
        if (tab === 'active') list = list.filter((s) => s.status !== 'closed');
        setSessions(list);
      } catch {
        showToast('Failed to load sessions', 'error');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [tab]);

  return (
    <AppLayout title="My Sessions">
      {/* Inner top bar: tabs + create button */}
      <div style={{
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'space-between',
        marginBottom:   theme.spacing.xl,
        flexWrap:       'wrap',
        gap:            theme.spacing.sm,
      }}>
        {/* Filter tabs */}
        <div style={{ display: 'flex', gap: '32px' }}>
          {TABS.map((t) => {
            const isActive = tab === t;
            return (
              <button
                key={t}
                onClick={() => setTab(t)}
                style={{
                  background:    'none',
                  border:        'none',
                  padding:       '20px 0',
                  fontSize:      '14px',
                  fontWeight:    theme.fontWeight.bold,
                  letterSpacing: '0.05em',
                  color:         isActive ? '#fff' : 'rgba(255,255,255,0.4)',
                  cursor:        'pointer',
                  position:      'relative',
                  textTransform: 'capitalize',
                  transition:    'color 0.2s',
                }}
              >
                {t.charAt(0).toUpperCase() + t.slice(1)}
                {isActive && (
                  <div style={{
                    position:   'absolute',
                    bottom:     0,
                    left:       0,
                    width:      '100%',
                    height:     '2px',
                    background: theme.colors.accent,
                  }} />
                )}
              </button>
            );
          })}
        </div>

        {/* Create button */}
        <button
          onClick={() => navigate('/sessions/new')}
          style={{
            background:    theme.colors.accent,
            color:         '#fff',
            border:        'none',
            padding:       '8px 24px',
            borderRadius:  theme.borderRadius.md,
            fontWeight:    theme.fontWeight.bold,
            fontSize:      '14px',
            letterSpacing: '0.05em',
            cursor:        'pointer',
            display:       'flex',
            alignItems:    'center',
            gap:           '6px',
            transition:    'filter 0.15s, transform 0.1s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.filter = 'brightness(1.1)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.filter = 'none'; }}
          onMouseDown={(e) => { e.currentTarget.style.transform = 'scale(0.95)'; }}
          onMouseUp={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>add</span>
          Create New Session
        </button>
      </div>

      {/* Session list */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: theme.spacing.xxl, color: 'rgba(255,255,255,0.4)' }}>
          Loading…
        </div>
      ) : sessions.length === 0 ? (
        <EmptyState onCreateClick={() => navigate('/sessions/new')} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {sessions.map((s) => (
            <SessionCard key={s.sessionId} session={s} onClick={() => navigate(`/sessions/${s.sessionId}`)} />
          ))}
        </div>
      )}
    </AppLayout>
  );
}

// ─── Session Card ─────────────────────────────────────────────────────────────
function SessionCard({ session, onClick }) {
  const isClosed  = session.status === 'closed';
  const isVoting  = session.status === 'voting';
  const isWaiting = session.status === 'waiting';

  const statusConfig = {
    voting:  { bg: 'rgba(229,9,20,0.2)', color: '#E50914', border: 'rgba(229,9,20,0.3)', label: 'Voting',  pulse: true },
    waiting: { bg: 'rgba(234,179,8,0.2)', color: '#eab308', border: 'rgba(234,179,8,0.3)', label: 'Waiting', pulse: false },
    closed:  { bg: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.6)', border: 'rgba(255,255,255,0.1)', label: 'Closed', pulse: false },
  };
  const cfg = statusConfig[session.status] || statusConfig.closed;

  return (
    <div
      onClick={onClick}
      style={{
        background:   '#131313',
        border:       `1px solid ${theme.colors.border}`,
        borderRadius: '12px',
        padding:      '24px',
        display:      'flex',
        alignItems:   'center',
        justifyContent: 'space-between',
        cursor:       'pointer',
        opacity:      isClosed ? 0.6 : 1,
        transition:   'background 0.2s, opacity 0.2s',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = '#1f1f1f';
        if (isClosed) e.currentTarget.style.opacity = '1';
        e.currentTarget.querySelector('[data-chevron]').style.transform = 'translateX(4px)';
        e.currentTarget.querySelector('[data-chevron]').style.color = '#fff';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = '#131313';
        if (isClosed) e.currentTarget.style.opacity = '0.6';
        e.currentTarget.querySelector('[data-chevron]').style.transform = 'translateX(0)';
        e.currentTarget.querySelector('[data-chevron]').style.color = 'rgba(255,255,255,0.2)';
      }}
    >
      {/* Left: poster + title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flex: 1, minWidth: 0 }}>
        {/* Poster thumbnail */}
        <div style={{
          width:        '64px',
          height:       '64px',
          borderRadius: '8px',
          background:   theme.colors.surfaceHigh,
          overflow:     'hidden',
          flexShrink:   0,
          display:      'flex',
          alignItems:   'center',
          justifyContent: 'center',
        }}>
          <span className="material-symbols-outlined" style={{ color: 'rgba(255,255,255,0.2)', fontSize: '28px' }}>movie</span>
        </div>

        <div style={{ minWidth: 0 }}>
          <h3 style={{
            fontSize:     '18px',
            fontWeight:   theme.fontWeight.semibold,
            color:        '#fff',
            marginBottom: '4px',
            overflow:     'hidden',
            textOverflow: 'ellipsis',
            whiteSpace:   'nowrap',
          }}>
            {session.title}
          </h3>
          <p style={{ fontSize: theme.fontSize.sm, color: 'rgba(255,255,255,0.4)' }}>
            Hosted by <span style={{ color: '#fff' }}>{session.hostName}</span>
          </p>
        </div>
      </div>

      {/* Middle: stats */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '32px', marginRight: '48px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'rgba(255,255,255,0.6)' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>group</span>
          <span style={{ fontWeight: theme.fontWeight.bold, fontSize: '14px' }}>
            {session.participants?.length ?? 0} Participants
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'rgba(255,255,255,0.6)' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>movie</span>
          <span style={{ fontWeight: theme.fontWeight.bold, fontSize: '14px' }}>
            {session.shortlist?.length ?? 0} Movies
          </span>
        </div>
      </div>

      {/* Right: status pill + chevron */}
      <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
        <span style={{
          background:   cfg.bg,
          color:        cfg.color,
          border:       `1px solid ${cfg.border}`,
          borderRadius: '9999px',
          padding:      '6px 16px',
          fontSize:     '12px',
          fontWeight:   theme.fontWeight.bold,
          display:      'flex',
          alignItems:   'center',
          gap:          '6px',
        }}>
          {cfg.pulse && (
            <span style={{
              width:      '8px',
              height:     '8px',
              borderRadius: '50%',
              background: theme.colors.accent,
              animation:  'pulse-red 1s ease-in-out infinite',
              flexShrink: 0,
            }} />
          )}
          {cfg.label}
        </span>

        <span
          data-chevron
          className="material-symbols-outlined"
          style={{
            color:      'rgba(255,255,255,0.2)',
            marginLeft: '24px',
            fontSize:   '24px',
            transition: 'transform 0.2s, color 0.2s',
          }}
        >
          chevron_right
        </span>
      </div>
    </div>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────
function EmptyState({ onCreateClick }) {
  return (
    <div style={{
      display:        'flex',
      flexDirection:  'column',
      alignItems:     'center',
      justifyContent: 'center',
      padding:        '160px 0',
    }}>
      <div style={{
        width:          '96px',
        height:         '96px',
        background:     'rgba(255,255,255,0.05)',
        borderRadius:   '50%',
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'center',
        marginBottom:   '24px',
      }}>
        <span className="material-symbols-outlined" style={{ fontSize: '48px', color: 'rgba(255,255,255,0.2)' }}>
          movie
        </span>
      </div>
      <h3 style={{ fontSize: '20px', fontWeight: theme.fontWeight.semibold, color: '#fff', marginBottom: '8px' }}>
        No active sessions found
      </h3>
      <p style={{ color: 'rgba(255,255,255,0.4)', maxWidth: '340px', textAlign: 'center', marginBottom: '32px' }}>
        Start a new session to invite friends and decide what movie to watch tonight.
      </p>
      <button
        onClick={onCreateClick}
        style={{
          background:   'rgba(255,255,255,0.05)',
          border:       '1px solid rgba(255,255,255,0.1)',
          color:        '#fff',
          padding:      '12px 32px',
          borderRadius: theme.borderRadius.md,
          fontWeight:   theme.fontWeight.bold,
          fontSize:     '14px',
          cursor:       'pointer',
          transition:   'background 0.2s',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
      >
        Create New Session
      </button>
    </div>
  );
}
