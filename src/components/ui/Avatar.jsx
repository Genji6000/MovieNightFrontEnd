import React from 'react';
import { theme } from '../../styles/theme';

// Stable color palette for avatar backgrounds — consistent per username
const COLORS = ['#e50914', '#2563eb', '#7c3aed', '#0891b2', '#059669', '#d97706', '#dc2626'];

/**
 * Picks a consistent color from the palette based on the user's name.
 * The same name always gets the same color.
 */
function getColor(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return COLORS[Math.abs(hash) % COLORS.length];
}

const sizes = {
  sm: { width: '32px', height: '32px', fontSize: theme.fontSize.sm },
  md: { width: '44px', height: '44px', fontSize: theme.fontSize.base },
  lg: { width: '64px', height: '64px', fontSize: theme.fontSize.xl },
  xl: { width: '96px', height: '96px', fontSize: theme.fontSize.xxl },
};

/**
 * Circular avatar showing the user's first initial with a name-based color.
 * @param {string} name - User's display name
 * @param {string} size - 'sm' | 'md' | 'lg' | 'xl'
 */
export default function Avatar({ name = '?', size = 'md' }) {
  const s = sizes[size] || sizes.md;
  const initial = name.charAt(0).toUpperCase();

  return (
    <div
      style={{
        ...s,
        background: getColor(name),
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: theme.fontWeight.black,
        color: '#fff',
        flexShrink: 0,
        userSelect: 'none',
      }}
    >
      {initial}
    </div>
  );
}
