import React, { useState, useEffect } from 'react';
import AppLayout from '../components/layout/AppLayout';
import Avatar from '../components/ui/Avatar';
import MovieRankItem from '../components/shared/MovieRankItem';
import Loader from '../components/ui/Loader';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import { theme } from '../styles/theme';
import { getUserStats, getTopMovies } from '../services/api';
import { formatDate, getErrorMessage } from '../utils/helpers';

/**
 * Profile page — user info card, personal stats, and top movies leaderboard.
 */
export default function ProfilePage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [stats, setStats] = useState(null);
  const [topMovies, setTopMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [statsRes, moviesRes] = await Promise.all([getUserStats(), getTopMovies()]);
      setStats(statsRes.data);
      setTopMovies(moviesRes.data.topMovies);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }

  const statCard = (label, value) => (
    <div style={{ background: theme.colors.surfaceMid, borderRadius: theme.borderRadius.lg, padding: theme.spacing.lg, textAlign: 'center', border: `1px solid ${theme.colors.borderSubtle}` }}>
      <p style={{ fontSize: theme.fontSize.xxl, fontWeight: theme.fontWeight.black, color: theme.colors.accent }}>{value ?? '—'}</p>
      <p style={{ fontSize: theme.fontSize.xs, color: theme.colors.textMuted, fontWeight: theme.fontWeight.bold, textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '4px' }}>{label}</p>
    </div>
  );

  return (
    <AppLayout title="Profile">
      {loading ? (
        <Loader fullPage size="md" />
      ) : (
        <div style={{ maxWidth: '800px', display: 'flex', flexDirection: 'column', gap: theme.spacing.xl }}>

          {/* User info card */}
          <div style={{ background: theme.colors.surfaceHigh, border: `1px solid ${theme.colors.borderSubtle}`, borderRadius: theme.borderRadius.xl, padding: theme.spacing.xl, display: 'flex', alignItems: 'center', gap: theme.spacing.xl, flexWrap: 'wrap' }}>
            <Avatar name={user?.name} size="xl" />
            <div style={{ flex: 1, minWidth: '200px' }}>
              <h2 style={{ fontSize: theme.fontSize.xxl, fontWeight: theme.fontWeight.black, color: theme.colors.text }}>{user?.name}</h2>
              <p style={{ color: theme.colors.textMuted, fontSize: theme.fontSize.md, marginTop: '4px' }}>{user?.email}</p>
              <p style={{ color: theme.colors.textSubtle, fontSize: theme.fontSize.sm, marginTop: '8px' }}>
                Member since {formatDate(user?.createdAt)}
              </p>
            </div>
          </div>

          {/* Stats row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: theme.spacing.md }}>
            {statCard('Total Sessions', stats?.totalSessions)}
            {statCard('Hosted Sessions', stats?.hostedSessions)}
            {stats?.favoriteMovie
              ? statCard('Favorite Movie', stats.favoriteMovie.title)
              : statCard('Favorite Movie', '—')}
          </div>

          {/* Empty state — no sessions yet */}
          {stats?.totalSessions === 0 && (
            <div style={{ textAlign: 'center', padding: theme.spacing.xl, color: theme.colors.textMuted, background: theme.colors.surfaceHigh, border: `1px solid ${theme.colors.borderSubtle}`, borderRadius: theme.borderRadius.xl }}>
              <span className="material-symbols-outlined" style={{ fontSize: '40px', display: 'block', marginBottom: theme.spacing.sm, color: theme.colors.textSubtle }}>movie</span>
              <p style={{ fontWeight: theme.fontWeight.bold, color: theme.colors.text, marginBottom: '4px' }}>No sessions yet</p>
              <p style={{ fontSize: theme.fontSize.sm }}>Join your first voting session to see your stats here</p>
            </div>
          )}

          {/* Top movies leaderboard */}
          <div style={{ background: theme.colors.surfaceHigh, border: `1px solid ${theme.colors.borderSubtle}`, borderRadius: theme.borderRadius.xl, overflow: 'hidden' }}>
            <div style={{ padding: `${theme.spacing.lg} ${theme.spacing.xl}`, borderBottom: `1px solid ${theme.colors.borderSubtle}` }}>
              <h3 style={{ fontSize: theme.fontSize.xs, fontWeight: theme.fontWeight.bold, color: theme.colors.textSubtle, textTransform: 'uppercase', letterSpacing: '0.15em' }}>
                Most Picked Movies (Global)
              </h3>
            </div>
            {topMovies.length === 0 ? (
              <div style={{ padding: theme.spacing.xl, textAlign: 'center', color: theme.colors.textMuted }}>
                No winners recorded yet
              </div>
            ) : (
              <div style={{ padding: `${theme.spacing.sm} 0` }}>
                {topMovies.map((movie, i) => (
                  <MovieRankItem key={movie.tmdbId} rank={i + 1} movie={movie} />
                ))}
              </div>
            )}
          </div>

        </div>
      )}
    </AppLayout>
  );
}
