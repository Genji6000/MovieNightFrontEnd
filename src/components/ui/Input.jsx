import React from 'react';
import { theme } from '../../styles/theme';

/**
 * Reusable dark-themed input field with optional label, icon, and error message.
 * @param {string} label - Text label shown above the input
 * @param {string} icon - Material Symbol name (e.g. 'mail', 'lock')
 * @param {string} error - Error message shown in red below the input
 */
export default function Input({
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
  icon,
  name,
  required,
  disabled,
}) {
  const containerStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing.xs,
    width: '100%',
  };

  const labelStyle = {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textSubtle,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
  };

  const inputWrapperStyle = {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  };

  const inputStyle = {
    width: '100%',
    background: '#0e0e0e',
    border: `1px solid ${error ? theme.colors.danger : theme.colors.textDisabled}`,
    borderRadius: theme.borderRadius.md,
    padding: icon ? '12px 14px 12px 44px' : '12px 14px',
    color: theme.colors.text,
    fontSize: theme.fontSize.base,
    fontFamily: theme.font,
    outline: 'none',
    transition: 'border-color 0.15s ease',
    opacity: disabled ? 0.5 : 1,
  };

  const iconStyle = {
    position: 'absolute',
    left: '14px',
    color: theme.colors.textSubtle,
    fontSize: '18px',
    pointerEvents: 'none',
  };

  const errorStyle = {
    fontSize: theme.fontSize.sm,
    color: theme.colors.danger,
  };

  return (
    <div style={containerStyle}>
      {label && <label style={labelStyle}>{label}</label>}
      <div style={inputWrapperStyle}>
        {icon && (
          <span className="material-symbols-outlined" style={iconStyle}>{icon}</span>
        )}
        <input
          type={type}
          name={name}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
          disabled={disabled}
          style={inputStyle}
          onFocus={(e) => {
            e.target.style.borderColor = error ? theme.colors.danger : theme.colors.accent;
          }}
          onBlur={(e) => {
            e.target.style.borderColor = error ? theme.colors.danger : theme.colors.textDisabled;
          }}
        />
      </div>
      {error && <span style={errorStyle}>{error}</span>}
    </div>
  );
}
