import React from 'react';
import { theme } from '../../styles/theme';

/**
 * Reusable dark card container matching the design's surface-container-high style.
 * @param {boolean} hoverable - Adds hover background change
 * @param {function} onClick - Makes the card clickable with pointer cursor
 */
export default function Card({ children, padding = theme.spacing.lg, hoverable = false, onClick, style = {} }) {
  const cardStyle = {
    background: theme.colors.surfaceHigh,
    border: `1px solid ${theme.colors.borderSubtle}`,
    borderRadius: theme.borderRadius.xl,
    padding,
    transition: 'all 0.15s ease',
    cursor: onClick ? 'pointer' : 'default',
    ...style,
  };

  return (
    <div
      style={cardStyle}
      onClick={onClick}
      onMouseEnter={(e) => {
        if (hoverable || onClick) {
          e.currentTarget.style.background = '#323232';
          e.currentTarget.style.borderColor = 'rgba(229,9,20,0.3)';
        }
      }}
      onMouseLeave={(e) => {
        if (hoverable || onClick) {
          e.currentTarget.style.background = theme.colors.surfaceHigh;
          e.currentTarget.style.borderColor = theme.colors.borderSubtle;
        }
      }}
    >
      {children}
    </div>
  );
}
