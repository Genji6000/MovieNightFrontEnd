import React from 'react';
import { theme } from '../../styles/theme';

const sizes = {
  sm: '20px',
  md: '36px',
  lg: '56px',
};

/**
 * CSS spinning loader using the accent red color.
 * @param {string} size - 'sm' | 'md' | 'lg'
 * @param {boolean} fullPage - Centers the loader in the full viewport
 */
export default function Loader({ size = 'md', fullPage = false }) {
  const diameter = sizes[size] || sizes.md;
  const thickness = size === 'sm' ? '2px' : size === 'lg' ? '5px' : '3px';

  const spinnerStyle = {
    width: diameter,
    height: diameter,
    border: `${thickness} solid ${theme.colors.borderSubtle}`,
    borderTop: `${thickness} solid ${theme.colors.accent}`,
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  };

  if (fullPage) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100%', flex: 1 }}>
        <div style={spinnerStyle} />
      </div>
    );
  }

  return <div style={spinnerStyle} />;
}
