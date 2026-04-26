import React, { useState, useEffect, useRef, useCallback } from 'react';
import AppLayout from '../components/layout/AppLayout';
import MovieGrid from '../components/movies/MovieGrid';
import MovieDetailModal from '../components/movies/MovieDetailModal';
import GenreFilter from '../components/movies/GenreFilter';
import Modal from '../components/ui/Modal';
import Loader from '../components/ui/Loader';
import { useToast } from '../context/ToastContext';
import { theme } from '../styles/theme';
import * as api from '../services/api';

export default function MovieSearchPage() {
  const { showToast } = useToast();

  const [searchQuery,    setSearchQuery]    = useState('');
  const [inputValue,     setInputValue]     = useState('');
  const [searchResults,  setSearchResults]  = useState([]);
  const [genres,         setGenres]         = useState([]);
  const [selectedGenre,  setSelectedGenre]  = useState(null);
  const [currentPage,    setCurrentPage]    = useState(1);
  const [totalPages,     setTotalPages]     = useState(1);
  const [loading,        setLoading]        = useState(false);
  const [detailMovie,    setDetailMovie]    = useState(null);
  const [detailLoading,  setDetailLoading]  = useState(false);
  const [sessionModal,   setSessionModal]   = useState(false);
  const [pendingMovie,   setPendingMovie]   = useState(null);
  const [activeSessions, setActiveSessions] = useState([]);
  const [sessionsLoading,setSessionsLoading]= useState(false);

  const debounceRef = useRef(null);

  // Load genres on mount
  useEffect(() => {
    api.getGenres().then((res) => setGenres(res.data.genres || [])).catch(() => {});
  }, []);

  // Debounced search: fires 500ms after the user stops typing
  function handleInputChange(e) {
    const val = e.target.value;
    setInputValue(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (val.trim()) {
        setSearchQuery(val.trim());
        setCurrentPage(1);
        setSearchResults([]);
      }
    }, 500);
  }

  // Trigger search on Enter key immediately (no debounce)
  function handleKeyDown(e) {
    if (e.key === 'Enter' && inputValue.trim()) {
      clearTimeout(debounceRef.current);
      setSearchQuery(inputValue.trim());
      setCurrentPage(1);
      setSearchResults([]);
    }
  }

  // Run search whenever query or page changes
  useEffect(() => {
    if (!searchQuery) return;
    setLoading(true);
    api.searchMovies(searchQuery, currentPage)
      .then((res) => {
        const { results, totalPages: tp } = res.data;
        setSearchResults((prev) => currentPage === 1 ? results : [...prev, ...results]);
        setTotalPages(tp || 1);
      })
      .catch(() => showToast('Search failed. Please try again.', 'error'))
      .finally(() => setLoading(false));
  }, [searchQuery, currentPage]);

  // Client-side genre filter on search results
  const filteredResults = selectedGenre
    ? searchResults.filter((m) => (m.genreIds || []).includes(selectedGenre))
    : searchResults;

  // Open detail modal — fetch full details if not already cached
  async function handleViewDetails(movie) {
    setDetailLoading(true);
    setDetailMovie(movie); // show partial data immediately
    try {
      const res = await api.getMovieDetails(movie.tmdbId);
      setDetailMovie(res.data.movie);
    } catch {
      // Partial data is still useful — keep what we have
    } finally {
      setDetailLoading(false);
    }
  }

  // Open session picker modal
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
    <AppLayout title="Search Movies">
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: `0 ${theme.spacing.sm}` }}>

        {/* Search bar */}
        <section style={{ marginBottom: theme.spacing.xl }}>
          <div style={{ position: 'relative' }}>
            <span className="material-symbols-outlined" style={{
              position: 'absolute', left: '20px', top: '50%', transform: 'translateY(-50%)',
              color: theme.colors.textMuted, fontSize: '22px', pointerEvents: 'none',
            }}>
              search
            </span>
            <input
              type="text"
              placeholder="Search for movies, actors, or directors..."
              value={inputValue}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              style={{
                width: '100%', boxSizing: 'border-box',
                background: theme.colors.surface, border: `1px solid ${theme.colors.border}`,
                color: theme.colors.text, padding: '20px 20px 20px 56px',
                borderRadius: theme.borderRadius.xl, fontSize: theme.fontSize.lg,
                outline: 'none', transition: 'border-color 0.15s, box-shadow 0.15s',
                fontFamily: theme.font,
              }}
              onFocus={(e) => {
                e.target.style.borderColor = theme.colors.accent;
                e.target.style.boxShadow = `0 0 0 2px ${theme.colors.accentGlow}`;
              }}
              onBlur={(e) => {
                e.target.style.borderColor = theme.colors.border;
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>
        </section>

        {/* Genre filter chips */}
        {genres.length > 0 && (
          <section style={{ marginBottom: theme.spacing.xl }}>
            <GenreFilter
              genres={genres}
              selectedGenreId={selectedGenre}
              onSelect={setSelectedGenre}
            />
          </section>
        )}

        {/* Results */}
        {!searchQuery ? (
          <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            padding: '80px 0', gap: theme.spacing.md,
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: '64px', color: theme.colors.textMuted }}>
              local_movies
            </span>
            <p style={{ color: theme.colors.textMuted, fontSize: theme.fontSize.lg, textAlign: 'center' }}>
              Search for a movie to get started!
            </p>
          </div>
        ) : (
          <MovieGrid
            movies={filteredResults}
            genres={genres}
            onViewDetails={handleViewDetails}
            onAddToSession={handleAddToSession}
            loading={loading}
            emptyMessage={`No movies found for "${searchQuery}". Try a different search.`}
            hasMore={hasMore && !selectedGenre}
            onLoadMore={() => setCurrentPage((p) => p + 1)}
          />
        )}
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
