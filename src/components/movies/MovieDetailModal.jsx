import React, { useState, useEffect } from 'react';
import CastList from './CastList';
import WatchProviders from './WatchProviders';
import { getWatchProviders } from '../../services/api';
import { theme } from '../../styles/theme';

const TMDB_POSTER   = 'https://image.tmdb.org/t/p/w342';
const TMDB_BACKDROP = 'https://image.tmdb.org/t/p/w780';

/**
 * Full-screen movie details modal.
 * Shows backdrop banner, poster, cast, director, and Add to Session button.
 * Wider than the standard Modal component — uses its own overlay.
 */
export default function MovieDetailModal({ movie, isOpen, onClose, onAddToSession }) {
  const [providers, setProviders]           = useState(null);
  const [providersLoading, setProvidersLoading] = useState(false);
  const [region, setRegion]                 = useState('EG');

  useEffect(() => {
    if (!isOpen || !movie?.tmdbId) return;
    setProviders(null);
    setProvidersLoading(true);
    getWatchProviders(movie.tmdbId, region)
      .then((res) => setProviders(res.data.providers))
      .catch(() => setProviders(null))
      .finally(() => setProvidersLoading(false));
  }, [isOpen, movie?.tmdbId, region]);

  if (!isOpen || !movie) return null;

  const backdropSrc = movie.backdropPath
    ? `${TMDB_BACKDROP}${movie.backdropPath}`
    : movie.backdropUrl || null;

  const posterSrc = movie.posterPath
    ? `${TMDB_POSTER}${movie.posterPath}`
    : movie.posterUrl || null;

  const releaseYear = movie.releaseDate ? movie.releaseDate.split('-')[0] : '—';
  const runtime = movie.runtime ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m` : null;
  const genres  = (movie.genres || []).slice(0, 4);

  function handleOverlayClick(e) {
    if (e.target === e.currentTarget) onClose();
  }

  return (
    <div
      onClick={handleOverlayClick}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
        backdropFilter: 'blur(6px)', zIndex: 1000,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: theme.spacing.lg, overflowY: 'auto',
      }}
    >
      <div
        style={{
          background: theme.colors.surfaceMid, borderRadius: theme.borderRadius.xl,
          border: `1px solid ${theme.colors.border}`, width: '100%', maxWidth: '780px',
          overflow: 'hidden', position: 'relative', maxHeight: '90vh', overflowY: 'auto',
        }}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute', top: '16px', right: '16px', zIndex: 10,
            background: 'rgba(0,0,0,0.6)', border: 'none', borderRadius: theme.borderRadius.full,
            color: '#fff', cursor: 'pointer', width: '36px', height: '36px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>close</span>
        </button>

        {/* Backdrop banner */}
        <div style={{ position: 'relative', height: '220px', background: theme.colors.surfaceHigh }}>
          {backdropSrc && (
            <img
              src={backdropSrc}
              alt=""
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          )}
          {/* Gradient overlay so text below is readable */}
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to bottom, transparent 40%, rgba(32,31,31,0.95) 100%)',
          }} />
        </div>

        {/* Content area */}
        <div style={{ padding: `0 ${theme.spacing.xl} ${theme.spacing.xl}`, marginTop: '-60px', position: 'relative' }}>
          <div style={{ display: 'flex', gap: theme.spacing.lg, alignItems: 'flex-end', marginBottom: theme.spacing.lg }}>
            {/* Poster */}
            {posterSrc && (
              <img
                src={posterSrc}
                alt={movie.title}
                style={{
                  width: '120px', minWidth: '120px', height: '180px',
                  objectFit: 'cover', borderRadius: theme.borderRadius.lg,
                  border: `2px solid ${theme.colors.border}`, flexShrink: 0,
                }}
              />
            )}

            {/* Title block */}
            <div style={{ flex: 1, paddingBottom: '4px' }}>
              <h2 style={{
                fontSize: theme.fontSize.xxl, fontWeight: theme.fontWeight.bold,
                color: theme.colors.text, lineHeight: '1.2', margin: '0 0 8px',
              }}>
                {movie.title}
              </h2>
              <p style={{ color: theme.colors.textMuted, fontSize: theme.fontSize.sm, marginBottom: '8px' }}>
                {[releaseYear, runtime].filter(Boolean).join(' • ')}
              </p>
              {/* Rating */}
              {movie.voteAverage > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#f59e0b', fontVariationSettings: "'FILL' 1" }}>star</span>
                  <span style={{ fontWeight: theme.fontWeight.bold, color: theme.colors.text }}>
                    {movie.voteAverage.toFixed(1)}
                  </span>
                  {movie.voteCount > 0 && (
                    <span style={{ color: theme.colors.textMuted, fontSize: theme.fontSize.sm }}>
                      ({(movie.voteCount / 1000).toFixed(0)}k votes)
                    </span>
                  )}
                </div>
              )}
              {/* Genres */}
              {genres.length > 0 && (
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {genres.map((g) => (
                    <span key={g.id} style={{
                      padding: '3px 10px', background: theme.colors.surfaceHigh,
                      borderRadius: theme.borderRadius.full, fontSize: '11px',
                      fontWeight: theme.fontWeight.bold, color: theme.colors.textMuted,
                      textTransform: 'uppercase',
                    }}>
                      {g.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Overview */}
          {movie.overview && (
            <p style={{
              color: theme.colors.textMuted, fontSize: theme.fontSize.base,
              lineHeight: '1.6', marginBottom: theme.spacing.lg,
            }}>
              {movie.overview}
            </p>
          )}

          {/* Director */}
          {movie.director?.name && (
            <p style={{ color: theme.colors.textMuted, fontSize: theme.fontSize.sm, marginBottom: theme.spacing.lg }}>
              <span style={{ color: theme.colors.text, fontWeight: theme.fontWeight.bold }}>Director: </span>
              {movie.director.name}
            </p>
          )}

          {/* Cast */}
          {(movie.cast || []).length > 0 && (
            <div style={{ marginBottom: theme.spacing.lg }}>
              <h4 style={{
                fontSize: theme.fontSize.md, fontWeight: theme.fontWeight.bold,
                color: theme.colors.text, marginBottom: theme.spacing.sm,
                textTransform: 'uppercase', letterSpacing: '0.05em',
              }}>
                Cast
              </h4>
              <CastList cast={movie.cast} />
            </div>
          )}

          {/* Where to Watch */}
          <div style={{
            marginBottom: theme.spacing.lg,
            padding: theme.spacing.md,
            background: theme.colors.surfaceHigh,
            borderRadius: theme.borderRadius.lg,
            border: `1px solid ${theme.colors.borderSubtle}`,
          }}>
            <WatchProviders
              providers={providers}
              loading={providersLoading}
              region={region}
              onRegionChange={setRegion}
            />
          </div>

          {/* Add to Session button */}
          <button
            onClick={() => onAddToSession(movie)}
            style={{
              width: '100%', padding: '14px', background: theme.colors.accent,
              border: 'none', borderRadius: theme.borderRadius.md, color: '#fff',
              fontSize: theme.fontSize.base, fontWeight: theme.fontWeight.bold,
              cursor: 'pointer', transition: 'background 0.15s',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = theme.colors.accentDark; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = theme.colors.accent; }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>add</span>
            Add to Session
          </button>
        </div>
      </div>
    </div>
  );
}
