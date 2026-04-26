import React from 'react';
import { theme } from '../../styles/theme';

/**
 * Horizontal scrollable row of genre chips.
 * "All" chip is always first. Selected chip is accent red.
 */
export default function GenreFilter({ genres = [], selectedGenreId, onSelect }) {
  const chipBase = {
    padding: '8px 20px',
    borderRadius: theme.borderRadius.full,
    border: '1px solid transparent',
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.bold,
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    transition: 'all 0.15s ease',
  };

  const activeChip = {
    ...chipBase,
    background: theme.colors.accent,
    color: '#fff',
    borderColor: theme.colors.accent,
  };

  const inactiveChip = {
    ...chipBase,
    background: theme.colors.surfaceHigh,
    color: theme.colors.textMuted,
    borderColor: theme.colors.border,
  };

  return (
    <div
      style={{
        display: 'flex',
        gap: '10px',
        overflowX: 'auto',
        paddingBottom: '8px',
        scrollbarWidth: 'none',
        msOverflowStyle: 'none',
      }}
    >
      {/* "All" chip — clears genre filter */}
      <button
        style={selectedGenreId === null ? activeChip : inactiveChip}
        onClick={() => onSelect(null)}
      >
        All
      </button>

      {genres.map((genre) => (
        <button
          key={genre.id}
          style={selectedGenreId === genre.id ? activeChip : inactiveChip}
          onClick={() => onSelect(genre.id)}
          onMouseEnter={(e) => {
            if (selectedGenreId !== genre.id) {
              e.currentTarget.style.background = theme.colors.surfaceHighest;
              e.currentTarget.style.color = theme.colors.text;
            }
          }}
          onMouseLeave={(e) => {
            if (selectedGenreId !== genre.id) {
              e.currentTarget.style.background = theme.colors.surfaceHigh;
              e.currentTarget.style.color = theme.colors.textMuted;
            }
          }}
        >
          {genre.name}
        </button>
      ))}
    </div>
  );
}
