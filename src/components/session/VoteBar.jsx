import { theme } from '../../styles/theme';

/**
 * VoteBar — vote result bar used in two contexts:
 *
 *   mode="live"    (voting panel right column) — title + count label above a thick bar
 *   mode="results" (closed panel standings)    — rank number + thumbnail + title + bar row
 *
 * Props:
 *   movieTitle  {string}
 *   voteCount   {number}
 *   totalVotes  {number}
 *   isWinner    {boolean}
 *   rank        {number}   — 1-based rank (results mode only)
 *   posterUrl   {string}   — thumbnail src (results mode only)
 *   mode        {'live'|'results'}
 */
export default function VoteBar({
  movieTitle,
  voteCount   = 0,
  totalVotes  = 0,
  isWinner    = false,
  rank,
  posterUrl,
  mode        = 'live',
}) {
  const pct = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;

  if (mode === 'results') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
        {/* Rank number */}
        <span style={{
          width:      '32px',
          fontSize:   '24px',
          fontWeight: theme.fontWeight.black,
          color:      isWinner ? theme.colors.accent : 'rgba(255,255,255,0.2)',
          flexShrink: 0,
          textAlign:  'center',
        }}>
          {rank}
        </span>

        {/* Thumbnail */}
        <div style={{
          width:        '64px',
          height:       '80px',
          borderRadius: theme.borderRadius.md,
          background:   theme.colors.surfaceHigh,
          overflow:     'hidden',
          flexShrink:   0,
        }}>
          {posterUrl
            ? <img src={posterUrl} alt={movieTitle} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span className="material-symbols-outlined" style={{ color: 'rgba(255,255,255,0.2)', fontSize: '24px' }}>movie</span>
              </div>
          }
        </div>

        {/* Title + bar */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <span style={{
              fontWeight: theme.fontWeight.bold,
              color:      isWinner ? '#fff' : 'rgba(255,255,255,0.8)',
              fontSize:   '18px',
            }}>
              {movieTitle}
            </span>
            <span style={{ fontSize: theme.fontSize.sm, color: 'rgba(255,255,255,0.4)' }}>
              {voteCount} {voteCount === 1 ? 'Vote' : 'Votes'}
            </span>
          </div>
          <div style={{
            height:       '8px',
            background:   '#333333',
            borderRadius: theme.borderRadius.full,
            overflow:     'hidden',
          }}>
            <div style={{
              height:     '100%',
              width:      `${pct}%`,
              background: isWinner ? theme.colors.accent : 'rgba(255,255,255,0.2)',
              borderRadius: theme.borderRadius.full,
              transition: 'width 0.5s ease',
            }} />
          </div>
        </div>
      </div>
    );
  }

  // mode === 'live'
  return (
    <div style={{ marginBottom: '24px' }}>
      <div style={{
        display:        'flex',
        justifyContent: 'space-between',
        alignItems:     'flex-end',
        marginBottom:   '8px',
      }}>
        <span style={{
          fontWeight: theme.fontWeight.bold,
          fontSize:   theme.fontSize.md,
          color:      isWinner ? '#fff' : 'rgba(255,255,255,0.8)',
          letterSpacing: '0.05em',
        }}>
          {movieTitle}
        </span>
        <span style={{
          fontSize:   '24px',
          fontWeight: theme.fontWeight.bold,
          color:      isWinner ? theme.colors.accent : 'rgba(255,255,255,0.6)',
          lineHeight: 1,
        }}>
          {voteCount}
        </span>
      </div>
      <div style={{
        height:       '12px',
        background:   theme.colors.surfaceHigh,
        borderRadius: theme.borderRadius.full,
        overflow:     'hidden',
        border:       '1px solid #333333',
      }}>
        <div style={{
          height:     '100%',
          width:      `${pct}%`,
          background: isWinner ? theme.colors.accent : 'rgba(255,255,255,0.2)',
          borderRadius: theme.borderRadius.full,
          transition: 'width 0.4s ease',
        }} />
      </div>
    </div>
  );
}
