import React from 'react';
import { theme } from '../../styles/theme';

const TMDB_POSTER = 'https://image.tmdb.org/t/p/w185';

/**
 * Horizontal movie card matching the Search page Stitch design.
 * Shows poster, title, year, rating, genres, and action buttons.
 */
export default function MovieSearchCard({ movie, genres = [], onViewDetails, onAddToSession }) {
  const releaseYear = movie.releaseDate ? movie.releaseDate.split('-')[0] : '—';

  // Resolve genre names from genreIds using the genres lookup list
  const genreNames = (movie.genreIds || [])
    .slice(0, 2)
    .map((id) => genres.find((g) => g.id === id)?.name)
    .filter(Boolean);

  const posterSrc = movie.posterPath
    ? `${TMDB_POSTER}${movie.posterPath}`
    : movie.posterUrl || null;

  return (
    <div
      style={{
        display: 'flex',
        height: '180px',
        background: theme.colors.surface,
        border: `1px solid ${theme.colors.borderSubtle}`,
        borderRadius: theme.borderRadius.lg,
        overflow: 'hidden',
        transition: 'border-color 0.2s ease',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = `${theme.colors.accent}80`; }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = theme.colors.borderSubtle; }}
    >
      {/* Poster */}
      <div style={{ width: '120px', minWidth: '120px', overflow: 'hidden', position: 'relative' }}>
        {posterSrc ? (
          <img
            src={posterSrc}
            alt={movie.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <div style={{
            width: '100%', height: '100%',
            background: theme.colors.surfaceHigh,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: '40px', color: theme.colors.textMuted }}>movie</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div style={{ flex: 1, padding: '20px', display: 'flex', flexDirection: 'column' }}>
        {/* Title row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h3 style={{
              fontSize: theme.fontSize.xl, fontWeight: theme.fontWeight.semibold,
              color: theme.colors.text, lineHeight: '1.2', margin: 0,
            }}>
              {movie.title}
            </h3>
            <p style={{ fontSize: theme.fontSize.sm, color: theme.colors.textMuted, marginTop: '4px' }}>
              {releaseYear}
            </p>
          </div>
          {/* Rating badge */}
          {movie.voteAverage > 0 && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: '4px',
              background: theme.colors.surfaceHigh, padding: '4px 8px', borderRadius: theme.borderRadius.sm,
              flexShrink: 0,
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: '14px', color: '#f59e0b', fontVariationSettings: "'FILL' 1" }}>star</span>
              <span style={{ fontSize: '11px', fontWeight: theme.fontWeight.bold, color: theme.colors.text }}>
                {movie.voteAverage.toFixed(1)}
              </span>
            </div>
          )}
        </div>

        {/* Genre pills */}
        {genreNames.length > 0 && (
          <div style={{ display: 'flex', gap: '6px', marginTop: '10px' }}>
            {genreNames.map((name) => (
              <span key={name} style={{
                padding: '2px 8px', background: theme.colors.surfaceHigh,
                borderRadius: theme.borderRadius.sm,
                fontSize: '10px', fontWeight: theme.fontWeight.bold,
                color: theme.colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em',
              }}>
                {name}
              </span>
            ))}
          </div>
        )}

        {/* Action buttons */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: 'auto' }}>
          <button
            onClick={() => onViewDetails(movie)}
            style={{
              padding: '6px 14px', border: `1px solid ${theme.colors.border}`,
              borderRadius: theme.borderRadius.md, background: 'transparent',
              color: theme.colors.text, fontSize: '12px', fontWeight: theme.fontWeight.bold,
              cursor: 'pointer', transition: 'all 0.15s',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.color = '#000'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = theme.colors.text; }}
          >
            Details
          </button>
          <button
            onClick={() => onAddToSession(movie)}
            style={{
              padding: '6px 14px', background: theme.colors.accent, border: 'none',
              borderRadius: theme.borderRadius.md, color: '#fff',
              fontSize: '12px', fontWeight: theme.fontWeight.bold,
              cursor: 'pointer', transition: 'background 0.15s',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = theme.colors.accentDark; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = theme.colors.accent; }}
          >
            Add to Session
          </button>
        </div>
      </div>
    </div>
  );
}
