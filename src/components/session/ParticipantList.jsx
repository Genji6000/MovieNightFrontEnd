import { theme } from '../../styles/theme';

/**
 * ParticipantList — two display modes matching the Stitch designs:
 *
 *   mode="waiting" — detailed list: avatar + name + status (used in WaitingPanel sidebar)
 *   mode="voting"  — compact avatar row with green/gray voted dots (used in VotingPanel)
 *
 * Props:
 *   participants  {Array}   — [{ userId, name, hasVoted }]
 *   hostId        {string}
 *   mode          {'waiting'|'voting'}
 */
export default function ParticipantList({ participants = [], hostId, mode = 'waiting' }) {
  if (mode === 'voting') {
    return (
      <div>
        <p style={{
          fontSize:      theme.fontSize.xs,
          fontWeight:    theme.fontWeight.bold,
          color:         'rgba(255,255,255,0.6)',
          textTransform: 'uppercase',
          letterSpacing: '0.15em',
          marginBottom:  theme.spacing.md,
        }}>
          Active Voters
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
          {participants.map((p) => (
            <div key={p.userId} style={{ position: 'relative' }}>
              <div style={{
                width:           '48px',
                height:          '48px',
                borderRadius:    '50%',
                border:          `2px solid ${theme.colors.surfaceHigh}`,
                background:      theme.colors.surfaceHighest,
                display:         'flex',
                alignItems:      'center',
                justifyContent:  'center',
                fontSize:        theme.fontSize.md,
                fontWeight:      theme.fontWeight.bold,
                color:           '#fff',
                overflow:        'hidden',
              }}>
                {(p.name?.[0] || '?').toUpperCase()}
              </div>
              {/* Voted dot */}
              <span style={{
                position:     'absolute',
                bottom:       0,
                right:        0,
                width:        '12px',
                height:       '12px',
                borderRadius: '50%',
                background:   p.hasVoted ? theme.colors.success : '#6b7280',
                border:       `2px solid ${theme.colors.surfaceMid}`,
              }} title={p.hasVoted ? 'Voted' : 'Thinking...'} />
            </div>
          ))}
          {/* Empty slot hint */}
          <div style={{
            width:        '48px',
            height:       '48px',
            borderRadius: '50%',
            border:       '2px dashed #333333',
            display:      'flex',
            alignItems:   'center',
            justifyContent: 'center',
            color:        'rgba(255,255,255,0.2)',
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>add</span>
          </div>
        </div>
      </div>
    );
  }

  // mode === 'waiting' — detailed list
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: theme.spacing.md }}>
        <p style={{
          fontSize:      theme.fontSize.xs,
          fontWeight:    theme.fontWeight.bold,
          color:         '#fff',
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
        }}>
          Participants
        </p>
        <span style={{
          padding:      '2px 8px',
          background:   'rgba(255,255,255,0.1)',
          borderRadius: theme.borderRadius.sm,
          fontSize:     '10px',
          color:        'rgba(255,255,255,0.8)',
        }}>
          {participants.length} Online
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {participants.map((p) => {
          const isHost = p.userId === hostId;
          return (
            <div key={p.userId} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {/* Avatar */}
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <div style={{
                  width:        '40px',
                  height:       '40px',
                  borderRadius: '50%',
                  border:       isHost ? `2px solid ${theme.colors.accent}` : '1px solid rgba(255,255,255,0.1)',
                  padding:      isHost ? '2px' : 0,
                  background:   theme.colors.surfaceHighest,
                  display:      'flex',
                  alignItems:   'center',
                  justifyContent: 'center',
                  fontSize:     theme.fontSize.md,
                  fontWeight:   theme.fontWeight.bold,
                  color:        '#fff',
                  overflow:     'hidden',
                  boxSizing:    'border-box',
                }}>
                  {(p.name?.[0] || '?').toUpperCase()}
                </div>
                {/* Host star badge */}
                {isHost && (
                  <span style={{
                    position:     'absolute',
                    top:          '-4px',
                    right:        '-4px',
                    background:   '#eab308',
                    color:        '#000',
                    fontSize:     '8px',
                    fontWeight:   theme.fontWeight.black,
                    padding:      '1px 3px',
                    borderRadius: '2px',
                    lineHeight:   1.2,
                  }}>
                    ★
                  </span>
                )}
              </div>

              {/* Name + status */}
              <div>
                <p style={{
                  fontWeight: theme.fontWeight.bold,
                  fontSize:   theme.fontSize.sm,
                  color:      isHost ? '#fff' : 'rgba(255,255,255,0.7)',
                }}>
                  {p.name}{isHost ? ' (Host)' : ''}
                </p>
                <p style={{
                  fontSize:      '10px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color:         isHost
                    ? 'rgba(255,255,255,0.4)'
                    : p.hasVoted
                    ? theme.colors.success
                    : 'rgba(255,255,255,0.4)',
                  fontWeight: theme.fontWeight.bold,
                }}>
                  {isHost ? 'Managing Shortlist' : p.hasVoted ? 'Ready' : 'Browsing...'}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
