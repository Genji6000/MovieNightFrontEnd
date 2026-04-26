import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import Avatar from '../ui/Avatar';
import { theme } from '../../styles/theme';

const navItems = [
  { path: '/sessions',      label: 'Sessions',      icon: 'movie_filter' },
  { path: '/movies/search', label: 'Search Movies', icon: 'search' },
  { path: '/movies/browse', label: 'Browse Movies', icon: 'explore' },
  { path: '/friends',       label: 'Friends',       icon: 'group' },
  { path: '/history',       label: 'History',       icon: 'history' },
  { path: '/profile',       label: 'Profile',       icon: 'person' },
];

export default function Sidebar({ isOpen, isMobile, onClose }) {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    showToast('Logged out successfully', 'info');
    navigate('/login');
  }

  const sidebarStyle = {
    position: 'fixed',
    left: isMobile ? (isOpen ? 0 : `-${theme.spacing.sidebar}`) : 0,
    top: 0,
    width: theme.spacing.sidebar,
    height: '100vh',
    background: '#0f0f0f',
    borderRight: `1px solid ${theme.colors.borderSubtle}`,
    display: 'flex',
    flexDirection: 'column',
    zIndex: 100,
    overflowY: 'auto',
    transition: 'left 0.25s ease',
  };

  return (
    <aside style={sidebarStyle}>
      {/* Mobile close button */}
      {isMobile && (
        <button
          onClick={onClose}
          style={{
            position: 'absolute', top: '16px', right: '12px',
            background: 'transparent', border: 'none', color: theme.colors.textSubtle,
            cursor: 'pointer', padding: '4px', borderRadius: theme.borderRadius.sm,
            display: 'flex', alignItems: 'center',
          }}
          aria-label="Close menu"
        >
          <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>close</span>
        </button>
      )}

      {/* Branding */}
      <div style={{ padding: `${theme.spacing.xl} ${theme.spacing.xl} ${theme.spacing.lg}` }}>
        <h1 style={{ fontSize: theme.fontSize.xl, fontWeight: theme.fontWeight.black, color: theme.colors.accent, letterSpacing: '-0.02em' }}>
          Movie Night
        </h1>
        <p style={{ fontSize: '10px', color: theme.colors.textSubtle, fontWeight: theme.fontWeight.bold, letterSpacing: '0.2em', textTransform: 'uppercase', marginTop: '4px' }}>
          PREMIUM CINEMA
        </p>
      </div>

      {/* Nav links */}
      <nav style={{ flex: 1, padding: `0 ${theme.spacing.sm}` }}>
        {navItems.map(({ path, label, icon }) => (
          <NavLink
            key={path}
            to={path}
            onClick={isMobile ? onClose : undefined}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: theme.spacing.md,
              padding: `14px ${theme.spacing.lg}`,
              borderRadius: theme.borderRadius.md,
              color: isActive ? '#fff' : theme.colors.textSubtle,
              fontWeight: isActive ? theme.fontWeight.bold : theme.fontWeight.medium,
              borderLeft: isActive ? `4px solid ${theme.colors.accent}` : '4px solid transparent',
              background: isActive ? theme.colors.surfaceLow : 'transparent',
              transition: 'all 0.15s ease',
              fontSize: theme.fontSize.md,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
            })}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '22px' }}>{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User info + logout */}
      <div style={{ padding: theme.spacing.lg }}>
        <div style={{ background: theme.colors.surfaceLow, border: `1px solid ${theme.colors.borderSubtle}`, borderRadius: theme.borderRadius.xl, padding: theme.spacing.md }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.sm, marginBottom: theme.spacing.sm }}>
            <Avatar name={user?.name} size="sm" />
            <div style={{ minWidth: 0 }}>
              <p style={{ fontSize: theme.fontSize.sm, fontWeight: theme.fontWeight.bold, color: theme.colors.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.name}
              </p>
              <p style={{ fontSize: '10px', color: theme.colors.accent, fontWeight: theme.fontWeight.bold, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                MEMBER
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            style={{ width: '100%', background: 'transparent', border: `1px solid ${theme.colors.border}`, color: theme.colors.textMuted, padding: '8px', borderRadius: theme.borderRadius.md, fontSize: theme.fontSize.sm, fontWeight: theme.fontWeight.bold, cursor: 'pointer', letterSpacing: '0.05em', textTransform: 'uppercase', transition: 'all 0.15s' }}
            onMouseEnter={(e) => { e.target.style.borderColor = theme.colors.accent; e.target.style.color = theme.colors.accent; }}
            onMouseLeave={(e) => { e.target.style.borderColor = theme.colors.border; e.target.style.color = theme.colors.textMuted; }}
          >
            Sign Out
          </button>
        </div>
      </div>
    </aside>
  );
}
