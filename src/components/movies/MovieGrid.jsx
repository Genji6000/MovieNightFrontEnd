import React from 'react';
import MovieSearchCard from './MovieSearchCard';
import Loader from '../ui/Loader';
import { theme } from '../../styles/theme';

/**
 * Responsive 2-column grid of MovieSearchCard components.
 * Handles loading, empty, and load-more states.
 */
export default function MovieGrid({
  movies = [],
  genres = [],
  onViewDetails,
  onAddToSession,
  loading = false,
  emptyMessage = 'No movies found.',
  hasMore = false,
  onLoadMore,
}) {
  if (loading && movies.length === 0) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
        <Loader />
      </div>
    );
  }

  if (!loading && movies.length === 0) {
    return (
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        padding: '60px 0', gap: theme.spacing.md,
      }}>
        <span className="material-symbols-outlined" style={{ fontSize: '48px', color: theme.colors.textMuted }}>
          movie_filter
        </span>
        <p style={{ color: theme.colors.textMuted, fontSize: theme.fontSize.base, textAlign: 'center' }}>
          {emptyMessage}
        </p>
      </div>
    );
  }

  return (
    <div>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(480px, 1fr))',
        gap: theme.spacing.lg,
      }}>
        {movies.map((movie) => (
          <MovieSearchCard
            key={movie.tmdbId}
            movie={movie}
            genres={genres}
            onViewDetails={onViewDetails}
            onAddToSession={onAddToSession}
          />
        ))}
      </div>

      {/* Load More */}
      {(hasMore || (loading && movies.length > 0)) && (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '48px' }}>
          {loading ? (
            <Loader />
          ) : (
            <button
              onClick={onLoadMore}
              style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                padding: '12px 40px', border: `1px solid ${theme.colors.border}`,
                borderRadius: theme.borderRadius.md, background: 'transparent',
                color: theme.colors.textMuted, fontSize: theme.fontSize.sm,
                fontWeight: theme.fontWeight.bold, cursor: 'pointer',
                transition: 'all 0.15s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = theme.colors.accent;
                e.currentTarget.style.color = theme.colors.text;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = theme.colors.border;
                e.currentTarget.style.color = theme.colors.textMuted;
              }}
            >
              Load More Results
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>expand_more</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
