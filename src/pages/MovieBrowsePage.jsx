import React, { useState, useEffect } from 'react';
import AppLayout from '../components/layout/AppLayout';
import MovieGrid from '../components/movies/MovieGrid';
import MovieDetailModal from '../components/movies/MovieDetailModal';
import GenreFilter from '../components/movies/GenreFilter';
import Modal from '../components/ui/Modal';
import Loader from '../components/ui/Loader';
import { useToast } from '../context/ToastContext';
import { theme } from '../styles/theme';
import * as api from '../services/api';

const TMDB_POSTER = 'https://image.tmdb.org/t/p/w342';

export default function MovieBrowsePage() {
  const { showToast } = useToast();

  const [trending,       setTrending]       = useState([]);
  const [genres,         setGenres]         = useState([]);
  const [selectedGenre,  setSelectedGenre]  = useState(null);
  const [discoverResults,setDiscoverResults]= useState([]);
  const [currentPage,    setCurrentPage]    = useState(1);
  const [totalPages,     setTotalPages]     = useState(1);
  const [trendingLoading,setTrendingLoading]= useState(true);
  const [discoverLoading,setDiscoverLoading]= useState(false);
  const [detailMovie,    setDetailMovie]    = useState(null);
  const [sessionModal,   setSessionModal]   = useState(false);
  const [pendingMovie,   setPendingMovie]   = useState(null);
  const [activeSessions, setActiveSessions] = useState([]);
  const [sessionsLoading,setSessionsLoading]= useState(false);

  // Fetch trending and genres in parallel on mount
  useEffect(() => {
    setTrendingLoading(true);
    Promise.all([
      api.getTrending('week'),
      api.getGenres(),
    ])
      .then(([trendRes, genresRes]) => {
        setTrending(trendRes.data.movies || []);
        setGenres(genresRes.data.genres || []);
      })
      .catch(() => showToast('Failed to load content.', 'error'))
      .finally(() => setTrendingLoading(false));
  }, []);

  // Fetch discover results when genre or page changes
  useEffect(() => {
    if (selectedGenre === null) {
      setDiscoverResults([]);
      return;
    }
    setDiscoverLoading(true);
    api.discoverByGenre(selectedGenre, currentPage)
      .then((res) => {
        const { results, totalPages: tp } = res.data;
        setDiscoverResults((prev) => currentPage === 1 ? results : [...prev, ...results]);
        setTotalPages(tp || 1);
      })
      .catch(() => showToast('Failed to load movies.', 'error'))
      .finally(() => setDiscoverLoading(false));
  }, [selectedGenre, currentPage]);

  function handleGenreSelect(genreId) {
    setSelectedGenre(genreId);
    setCurrentPage(1);
    setDiscoverResults([]);
  }

  // Fetch full details then open modal
  async function handleViewDetails(movie) {
    setDetailMovie(movie);
    try {
      const res = await api.getMovieDetails(movie.tmdbId);
      setDetailMovie(res.data.movie);
    } catch {
      // Keep partial data
    }
  }

  async function handleAddToSession(movie) {
    setPendingMovie(movie);
    setSessionModal(true);
    setSessionsLoading(true);
    try {
      const res = await api.getActiveSessions();
      setActiveSessions(res.data.sessions || []);
    } catch {
      showToast('Could not load active sessions.', 'error');
    } finally {
      setSessionsLoading(false);
    }
  }

  async function handleSessionPick(sessionId) {
    if (!pendingMovie) return;
    try {
      await api.addTmdbMovieToSession(sessionId, pendingMovie.tmdbId);
      showToast(`"${pendingMovie.title}" added to session!`, 'success');
      setSessionModal(false);
      setPendingMovie(null);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to add movie.';
      showToast(msg, 'error');
    }
  }

  const hasMore = currentPage < totalPages;

  return (
    <AppLayout title="Browse Movies">
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: `0 ${theme.spacing.sm}` }}>

        {/* ── Trending section ─────────────────────────────────────────── */}
        <section style={{ marginBottom: theme.spacing.xl }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: theme.spacing.lg }}>
            <h2 style={{ fontSize: theme.fontSize.xxl, fontWeight: theme.fontWeight.bold, color: theme.colors.text, margin: 0 }}>
              Trending This Week
            </h2>
          </div>

          {trendingLoading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
              <Loader />
            </div>
          ) : (
            <div style={{
              display: 'flex', gap: theme.spacing.md,
              overflowX: 'auto', paddingBottom: '12px',
              scrollbarWidth: 'none', msOverflowStyle: 'none',
            }}>
              {trending.map((movie) => {
                const posterSrc = movie.posterPath
                  ? `${TMDB_POSTER}${movie.posterPath}`
                  : movie.posterUrl || null;

                return (
                  <div
                    key={movie.tmdbId}
                    onClick={() => handleViewDetails(movie)}
                    style={{
                      flexShrink: 0, width: '150px',
                      aspectRatio: '2/3', position: 'relative',
                      borderRadius: theme.borderRadius.lg, overflow: 'hidden',
                      cursor: 'pointer', transition: 'transform 0.3s, box-shadow 0.3s',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'scale(1.05)';
                      e.currentTarget.style.boxShadow = `0 0 0 2px ${theme.colors.accent}`;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    {posterSrc ? (
                      <img src={posterSrc} alt={movie.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ width: '100%', height: '100%', background: theme.colors.surfaceHigh, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span className="material-symbols-outlined" style={{ color: theme.colors.textMuted, fontSize: '32px' }}>movie</span>
                      </div>
                    )}
                    {/* Hover title overlay */}
                    <div style={{
                      position: 'absolute', inset: 0,
                      background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 50%)',
                      opacity: 0, transition: 'opacity 0.2s',
                      display: 'flex', alignItems: 'flex-end', padding: '10px',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.opacity = '1'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.opacity = '0'; }}
                    >
                      <span style={{ fontSize: '11px', fontWeight: theme.fontWeight.bold, color: '#fff', lineHeight: '1.2' }}>
                        {movie.title}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* ── Browse by Genre ──────────────────────────────────────────── */}
        <section>
          <h3 style={{
            fontSize: theme.fontSize.xl, fontWeight: theme.fontWeight.bold,
            color: theme.colors.text, marginBottom: theme.spacing.md,
          }}>
            Browse by Genre
          </h3>

          <div style={{ marginBottom: theme.spacing.xl }}>
            <GenreFilter genres={genres} selectedGenreId={selectedGenre} onSelect={handleGenreSelect} />
          </div>

          {selectedGenre === null ? (
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              padding: '60px 0', gap: theme.spacing.md,
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: '48px', color: theme.colors.textMuted }}>
                category
              </span>
              <p style={{ color: theme.colors.textMuted, fontSize: theme.fontSize.base, textAlign: 'center' }}>
                Select a genre to browse movies.
              </p>
            </div>
          ) : (
            <MovieGrid
              movies={discoverResults}
              genres={genres}
              onViewDetails={handleViewDetails}
              onAddToSession={handleAddToSession}
              loading={discoverLoading}
              emptyMessage="No movies found for this genre."
              hasMore={hasMore}
              onLoadMore={() => setCurrentPage((p) => p + 1)}
            />
          )}
        </section>
      </div>

      {/* Movie detail modal */}
      <MovieDetailModal
        movie={detailMovie}
        isOpen={!!detailMovie}
        onClose={() => setDetailMovie(null)}
        onAddToSession={(movie) => { setDetailMovie(null); handleAddToSession(movie); }}
      />

      {/* Session picker modal */}
      <Modal
        isOpen={sessionModal}
        onClose={() => { setSessionModal(false); setPendingMovie(null); }}
        title="Add to Session"
      >
        <p style={{ color: theme.colors.textMuted, fontSize: theme.fontSize.sm, marginBottom: theme.spacing.md }}>
          Choose a session to add <strong style={{ color: theme.colors.text }}>{pendingMovie?.title}</strong> to:
        </p>
        {sessionsLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: theme.spacing.xl }}>
            <Loader />
          </div>
        ) : activeSessions.length === 0 ? (
          <p style={{ color: theme.colors.textMuted, textAlign: 'center', padding: theme.spacing.lg }}>
            No active sessions. Create one from the Sessions page.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {activeSessions.map((s) => (
              <button
                key={s.sessionId}
                onClick={() => handleSessionPick(s.sessionId)}
                style={{
                  padding: '12px 16px', background: theme.colors.surfaceLow,
                  border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md,
                  color: theme.colors.text, textAlign: 'left', cursor: 'pointer',
                  fontSize: theme.fontSize.base, fontWeight: theme.fontWeight.medium,
                  transition: 'all 0.15s',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = theme.colors.accent; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = theme.colors.border; }}
              >
                {s.title}
              </button>
            ))}
          </div>
        )}
      </Modal>
    </AppLayout>
  );
}
