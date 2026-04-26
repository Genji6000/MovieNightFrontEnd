import { theme } from '../../styles/theme';

/**
 * MovieCard — three layouts matching the Stitch designs:
 *
 *   sessionStatus="waiting" — vertical poster (80×112px left), info right, Remove button
 *   sessionStatus="voting"  — landscape wide poster (left third), full info right,
 *                             Voted ✓ badge or Vote button, Change Vote link
 *   sessionStatus="closed"  — not used directly; closed panel uses VoteBar in results mode
 *
 * Props:
 *   movie         { tmdbId, title, posterUrl, overview, votes (number) }
 *   onVote        (tmdbId) => void
 *   onChangeVote  (tmdbId) => void
 *   onRemove      (tmdbId) => void   — host only, waiting status
 *   isHost        boolean
 *   userVotedFor  number|null        — tmdbId user already voted for
 *   sessionStatus 'waiting'|'voting'
 */
export default function MovieCard({
  movie,
  onVote,
  onChangeVote,
  onRemove,
  isHost        = false,
  userVotedFor  = null,
  sessionStatus = 'waiting',
}) {
  const votedForThis = userVotedFor === movie.tmdbId;

  // ── WAITING layout ─────────────────────────────────────────────────────────
  if (sessionStatus === 'waiting') {
    return (
      <div style={{
        background:   '#131313',
        border:       '1px solid rgba(255,255,255,0.05)',
        borderRadius: '12px',
        padding:      '16px',
        display:      'flex',
        gap:          '16px',
        marginBottom: '16px',
        transition:   'border-color 0.2s',
      }}
        onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)'; }}
      >
        {/* Poster */}
        <div style={{
          width:        '80px',
          height:       '112px',
          flexShrink:   0,
          borderRadius: theme.borderRadius.md,
          background:   theme.colors.surfaceMid,
          overflow:     'hidden',
        }}>
          {movie.posterUrl
            ? <img src={movie.posterUrl} alt={movie.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span className="material-symbols-outlined" style={{ color: 'rgba(255,255,255,0.2)', fontSize: '28px' }}>movie</span>
              </div>
          }
        </div>

        {/* Info */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minWidth: 0 }}>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: theme.fontWeight.semibold, color: '#fff', marginBottom: '4px' }}>
              {movie.title}
            </h3>
            {movie.overview && (
              <p style={{
                fontSize:  theme.fontSize.sm,
                color:     'rgba(255,255,255,0.5)',
                overflow:  'hidden',
                display:   '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                marginTop: '4px',
              }}>
                {movie.overview}
              </p>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
            {/* Genre tags placeholder */}
            <div style={{ display: 'flex', gap: '6px' }}>
              <span style={{
                padding:      '2px 8px',
                background:   theme.colors.surfaceHigh,
                borderRadius: '4px',
                fontSize:     '10px',
                color:        'rgba(255,255,255,0.6)',
                border:       '1px solid rgba(255,255,255,0.1)',
              }}>
                #{movie.tmdbId}
              </span>
            </div>

            {/* Remove button — host only */}
            {isHost && (
              <button
                onClick={() => onRemove?.(movie.tmdbId)}
                style={{
                  background: 'none',
                  border:     'none',
                  color:      theme.colors.accent,
                  fontWeight: theme.fontWeight.bold,
                  fontSize:   theme.fontSize.sm,
                  cursor:     'pointer',
                  display:    'flex',
                  alignItems: 'center',
                  gap:        '4px',
                  letterSpacing: '0.05em',
                  padding:    '0',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.filter = 'brightness(1.25)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.filter = 'none'; }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>close</span>
                Remove
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── VOTING layout ──────────────────────────────────────────────────────────
  return (
    <div style={{
      background:   votedForThis ? theme.colors.surfaceHigh : theme.colors.surfaceMid,
      borderRadius: '12px',
      overflow:     'hidden',
      border:       votedForThis
        ? `1px solid rgba(229,9,20,0.5)`
        : '1px solid #333333',
      display:      'flex',
      alignItems:   'stretch',
      marginBottom: '16px',
      transition:   'transform 0.3s',
    }}
      onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.01)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
    >
      {/* Wide poster */}
      <div style={{ width: '128px', flexShrink: 0, position: 'relative' }}>
        {movie.posterUrl
          ? <img
              src={movie.posterUrl} alt={movie.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover',
                filter: votedForThis ? 'none' : 'grayscale(1)',
                transition: 'filter 0.5s' }}
              onMouseEnter={(e) => { if (!votedForThis) e.target.style.filter = 'grayscale(0)'; }}
              onMouseLeave={(e) => { if (!votedForThis) e.target.style.filter = 'grayscale(1)'; }}
            />
          : <div style={{ width: '100%', height: '100%', minHeight: '140px', background: theme.colors.surfaceHighest, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span className="material-symbols-outlined" style={{ color: 'rgba(255,255,255,0.2)', fontSize: '32px' }}>movie</span>
            </div>
        }
        {/* Gradient overlay */}
        <div style={{
          position:   'absolute', inset: 0,
          background: `linear-gradient(to right, transparent, ${votedForThis ? theme.colors.surfaceHigh : theme.colors.surfaceMid})`,
        }} />
      </div>

      {/* Content */}
      <div style={{ flex: 1, padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
            <h3 style={{ fontSize: '20px', fontWeight: theme.fontWeight.semibold, color: '#fff' }}>
              {movie.title}
            </h3>
            {votedForThis && (
              <span style={{
                background:   'rgba(34,197,94,0.2)',
                color:        '#4ade80',
                fontSize:     '10px',
                padding:      '2px 8px',
                borderRadius: '4px',
                border:       '1px solid rgba(34,197,94,0.3)',
                fontWeight:   theme.fontWeight.bold,
                textTransform:'uppercase',
                letterSpacing:'0.08em',
                flexShrink:   0,
                marginLeft:   '8px',
              }}>
                Voted ✓
              </span>
            )}
          </div>

          {movie.overview && (
            <p style={{
              fontSize:  theme.fontSize.md,
              color:     'rgba(255,255,255,0.7)',
              overflow:  'hidden',
              display:   '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
            }}>
              {movie.overview}
            </p>
          )}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '16px' }}>
          <div>
            {!userVotedFor && (
              <button
                onClick={() => onVote?.(movie.tmdbId)}
                style={{
                  background:    theme.colors.accent,
                  color:         '#fff',
                  border:        'none',
                  fontWeight:    theme.fontWeight.bold,
                  fontSize:      theme.fontSize.sm,
                  padding:       '8px 24px',
                  borderRadius:  theme.borderRadius.md,
                  cursor:        'pointer',
                  letterSpacing: '0.05em',
                  transition:    'background 0.15s, transform 0.1s',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = theme.colors.accentDark; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = theme.colors.accent; }}
                onMouseDown={(e) => { e.currentTarget.style.transform = 'scale(0.95)'; }}
                onMouseUp={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
              >
                Vote
              </button>
            )}
            {userVotedFor && !votedForThis && (
              <button
                onClick={() => onChangeVote?.(movie.tmdbId)}
                style={{
                  background: 'none',
                  border:     'none',
                  color:      theme.colors.accent,
                  fontWeight: theme.fontWeight.bold,
                  fontSize:   theme.fontSize.sm,
                  cursor:     'pointer',
                  padding:    0,
                  textDecoration: 'underline',
                  transition: 'filter 0.15s',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.filter = 'brightness(1.25)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.filter = 'none'; }}
              >
                Change Vote
              </button>
            )}
          </div>

          {/* Vote count bubble */}
          {movie.votes > 0 && (
            <div style={{ display: 'flex', marginLeft: '8px' }}>
              <div style={{
                padding:      '2px 8px',
                background:   theme.colors.accent,
                borderRadius: theme.borderRadius.full,
                fontSize:     '10px',
                fontWeight:   theme.fontWeight.bold,
                color:        '#fff',
              }}>
                +{movie.votes}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
