import React, { useState, useEffect } from 'react';
import { theme } from '../../styles/theme';

const variantStyles = {
  success: { background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)', icon: 'check_circle', color: '#22c55e' },
  error:   { background: 'rgba(239,68,68,0.15)',  border: '1px solid rgba(239,68,68,0.3)',  icon: 'error',        color: '#ef4444' },
  info:    { background: theme.colors.surfaceHigh, border: `1px solid ${theme.colors.border}`, icon: 'info', color: theme.colors.textMuted },
};

/**
 * Individual toast notification that auto-dismisses after a delay.
 */
function ToastItem({ id, message, variant = 'info', onRemove }) {
  useEffect(() => {
    const timer = setTimeout(() => onRemove(id), 3000);
    return () => clearTimeout(timer);
  }, [id, onRemove]);

  const v = variantStyles[variant] || variantStyles.info;

  return (
    <div
      className="fade-in"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: theme.spacing.sm,
        padding: `${theme.spacing.sm} ${theme.spacing.md}`,
        borderRadius: theme.borderRadius.lg,
        boxShadow: theme.shadow.card,
        minWidth: '280px',
        maxWidth: '360px',
        ...v,
      }}
    >
      <span className="material-symbols-outlined" style={{ color: v.color, fontSize: '20px' }}>{v.icon}</span>
      <span style={{ flex: 1, fontSize: theme.fontSize.md, color: theme.colors.text }}>{message}</span>
      <button
        onClick={() => onRemove(id)}
        style={{ background: 'none', border: 'none', color: theme.colors.textMuted, cursor: 'pointer' }}
      >
        <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>close</span>
      </button>
    </div>
  );
}

/**
 * Toast container — renders stacked toasts at top-right.
 * Render this once in AppLayout.
 */
export default function ToastContainer({ toasts, onRemove }) {
  if (toasts.length === 0) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: theme.spacing.lg,
        right: theme.spacing.lg,
        display: 'flex',
        flexDirection: 'column',
        gap: theme.spacing.sm,
        zIndex: 9000,
      }}
    >
      {toasts.map((t) => (
        <ToastItem key={t.id} {...t} onRemove={onRemove} />
      ))}
    </div>
  );
}
