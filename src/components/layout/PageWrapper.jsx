import React from 'react';
import { theme } from '../../styles/theme';

export default function PageWrapper({ title, children, onMenuClick, showMenu }) {
  const headerStyle = {
    position: 'sticky',
    top: 0,
    zIndex: 40,
    background: 'rgba(15,15,15,0.8)',
    backdropFilter: 'blur(12px)',
    borderBottom: `1px solid ${theme.colors.borderSubtle}`,
    padding: `0 ${theme.spacing.xl}`,
    height: '64px',
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing.md,
  };

  const contentStyle = {
    padding: theme.spacing.xl,
    maxWidth: '1100px',
    margin: '0 auto',
    width: '100%',
    fontSize: theme.fontSize.md,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
      <header style={headerStyle}>
        {showMenu && (
          <button
            onClick={onMenuClick}
            aria-label="Open menu"
            style={{
              background: 'transparent', border: 'none', color: theme.colors.text,
              cursor: 'pointer', padding: '4px', borderRadius: theme.borderRadius.sm,
              display: 'flex', alignItems: 'center', flexShrink: 0,
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '26px' }}>menu</span>
          </button>
        )}
        <h2 style={{ fontSize: theme.fontSize.xl, fontWeight: theme.fontWeight.bold, color: theme.colors.text }}>
          {title}
        </h2>
      </header>
      <main style={{ flex: 1, overflowY: 'auto' }}>
        <div style={contentStyle} className="fade-in">
          {children}
        </div>
      </main>
    </div>
  );
}
