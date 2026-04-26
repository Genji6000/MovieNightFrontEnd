import React from 'react';
import { theme } from '../../styles/theme';

const TMDB_IMG = 'https://image.tmdb.org/t/p/w92';

/**
 * Single row in the Top Movies leaderboard on the Profile page.
 * @param {number} rank - Position (1-10)
 * @param {Object} movie - { tmdbId, title, posterUrl, wins }
 */
export default function MovieRankItem({ rank, movie }) {
  const isTop3 = rank <= 3;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: theme.spacing.md,
        padding: `${theme.spacing.sm} ${theme.spacing.md}`,
        borderRadius: theme.borderRadius.lg,
        background: isTop3 ? 'rgba(229,9,20,0.05)' : 'transparent',
        border: `1px solid ${isTop3 ? 'rgba(229,9,20,0.15)' : 'transparent'}`,
      }}
    >
      {/* Rank number */}
      <span
        style={{
          width: '28px',
          textAlign: 'center',
          fontWeight: theme.fontWeight.black,
          fontSize: isTop3 ? theme.fontSize.xl : theme.fontSize.base,
          color: isTop3 ? theme.colors.accent : theme.colors.textSubtle,
          flexShrink: 0,
        }}
      >
        {rank}
      </span>

      {/* Poster */}
      {movie.posterUrl ? (
        <img
          src={`${TMDB_IMG}${movie.posterUrl}`}
          alt={movie.title}
          style={{ width: '36px', height: '54px', borderRadius: theme.borderRadius.sm, objectFit: 'cover', flexShrink: 0 }}
          onError={(e) => { e.target.style.display = 'none'; }}
        />
      ) : (
        <div style={{ width: '36px', height: '54px', background: theme.colors.surfaceMid, borderRadius: theme.borderRadius.sm, flexShrink: 0 }} />
      )}

      {/* Title */}
      <span style={{ flex: 1, fontWeight: theme.fontWeight.semibold, color: theme.colors.text, fontSize: theme.fontSize.md }}>
        {movie.title}
      </span>

      {/* Win count */}
      <span style={{ fontSize: theme.fontSize.sm, color: theme.colors.accent, fontWeight: theme.fontWeight.bold, flexShrink: 0 }}>
        {movie.wins} {movie.wins === 1 ? 'win' : 'wins'}
      </span>
    </div>
  );
}
