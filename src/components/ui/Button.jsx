import React from 'react';
import { theme } from '../../styles/theme';

const variants = {
  primary: {
    background: theme.colors.accent,
    color: '#fff',
    border: 'none',
    hover: theme.colors.accentDark,
  },
  secondary: {
    background: 'transparent',
    color: theme.colors.text,
    border: `1px solid ${theme.colors.border}`,
    hover: theme.colors.surfaceHigh,
  },
  danger: {
    background: theme.colors.danger,
    color: '#fff',
    border: 'none',
    hover: '#dc2626',
  },
  ghost: {
    background: 'transparent',
    color: theme.colors.textMuted,
    border: 'none',
    hover: 'transparent',
  },
};

const sizes = {
  sm: { padding: '6px 12px', fontSize: theme.fontSize.sm },
  md: { padding: '10px 20px', fontSize: theme.fontSize.md },
  lg: { padding: '14px 28px', fontSize: theme.fontSize.base },
};

/**
 * Reusable button component matching the design system.
 * @param {string} variant - 'primary' | 'secondary' | 'danger' | 'ghost'
 * @param {string} size - 'sm' | 'md' | 'lg'
 * @param {boolean} fullWidth - stretches button to container width
 * @param {boolean} disabled
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  onClick,
  disabled = false,
  fullWidth = false,
  type = 'button',
  style = {},
}) {
  const v = variants[variant] || variants.primary;
  const s = sizes[size] || sizes.md;

  const baseStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    borderRadius: theme.borderRadius.md,
    fontWeight: theme.fontWeight.bold,
    fontFamily: theme.font,
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    transition: 'all 0.15s ease',
    width: fullWidth ? '100%' : 'auto',
    background: v.background,
    color: v.color,
    border: v.border,
    letterSpacing: '0.03em',
    ...s,
    ...style,
  };

  return (
    <button
      type={type}
      style={baseStyle}
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={(e) => {
        if (!disabled) e.currentTarget.style.background = v.hover;
      }}
      onMouseLeave={(e) => {
        if (!disabled) e.currentTarget.style.background = v.background;
      }}
    >
      {children}
    </button>
  );
}
