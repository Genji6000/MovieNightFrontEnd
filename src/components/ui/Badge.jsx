import React from 'react';
import { theme } from '../../styles/theme';

const variantStyles = {
  pending:  { background: 'rgba(245,158,11,0.15)', color: '#f59e0b' },
  accepted: { background: 'rgba(34,197,94,0.15)',  color: '#22c55e' },
  declined: { background: 'rgba(239,68,68,0.15)',  color: '#ef4444' },
  rejected: { background: 'rgba(239,68,68,0.15)',  color: '#ef4444' },
  archived: { background: 'rgba(113,115,115,0.2)', color: '#c6c6c7' },
};

/**
 * Small pill-shaped status badge.
 * @param {string} text - Display text
 * @param {string} variant - 'pending' | 'accepted' | 'declined' | 'archived'
 */
export default function Badge({ text, variant = 'pending' }) {
  const style = variantStyles[variant] || variantStyles.pending;

  return (
    <span
      style={{
        display: 'inline-block',
        padding: '3px 10px',
        borderRadius: theme.borderRadius.full,
        fontSize: theme.fontSize.xs,
        fontWeight: theme.fontWeight.bold,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        ...style,
      }}
    >
      {text}
    </span>
  );
}
