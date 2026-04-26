import { theme } from '../../styles/theme';

/**
 * TieBreakResult — shown in the closed/results panel when the winner was
 * decided by random tiebreaker rather than a clear majority.
 *
 * Design: amber border card matching the golden winner aesthetic.
 *
 * Props:
 *   tiedMovies  {Array}   — movies that were tied
 *   winner      {object}  — { tmdbId, title, posterUrl }
 */
export default function TieBreakResult({ tiedMovies = [], winner }) {
  return (
    <div style={{
      background:   '#1F1F1F',
      border:       '1px solid rgba(245,158,11,0.4)',
      borderRadius: theme.borderRadius.xl,
      padding:      theme.spacing.lg,
      marginBottom: theme.spacing.lg,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.sm, marginBottom: theme.spacing.md }}>
        <span className="material-symbols-outlined" style={{ color: '#f59e0b', fontSize: '20px' }}>
          shuffle
        </span>
        <span style={{
          fontSize:      theme.fontSize.sm,
          fontWeight:    theme.fontWeight.bold,
          color:         '#f59e0b',
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
        }}>
          Decided by Tiebreaker
        </span>
      </div>

      <p style={{ fontSize: theme.fontSize.sm, color: 'rgba(255,255,255,0.5)', marginBottom: theme.spacing.sm }}>
        These movies were tied:
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: theme.spacing.sm, marginBottom: theme.spacing.md }}>
        {tiedMovies.map((m) => {
          const isWinner = m.tmdbId === winner?.tmdbId;
          return (
            <span key={m.tmdbId} style={{
              padding:      '4px 12px',
              borderRadius: theme.borderRadius.full,
              background:   isWinner ? theme.colors.accent : theme.colors.surfaceHigh,
              color:        isWinner ? '#fff' : 'rgba(255,255,255,0.6)',
              fontSize:     theme.fontSize.sm,
              fontWeight:   isWinner ? theme.fontWeight.bold : theme.fontWeight.normal,
              border:       isWinner ? 'none' : '1px solid rgba(255,255,255,0.1)',
            }}>
              {m.title}
            </span>
          );
        })}
      </div>

      {winner && (
        <p style={{ fontSize: theme.fontSize.sm, color: 'rgba(255,255,255,0.7)' }}>
          <strong style={{ color: '#f59e0b' }}>{winner.title}</strong> was randomly selected as the winner.
        </p>
      )}
    </div>
  );
}
