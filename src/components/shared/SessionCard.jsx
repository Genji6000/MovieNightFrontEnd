import React from 'react';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { theme } from '../../styles/theme';
import { formatDate } from '../../utils/helpers';

const TMDB_IMG = 'https://image.tmdb.org/t/p/w92';

/**
 * Displays a single past session with winner info and archive action.
 * @param {Object} session - SessionRecord document
 * @param {function} onArchive - Called with sessionId when archive button is clicked
 */
export default function SessionCard({ session, onArchive }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: theme.spacing.md,
        background: theme.colors.surfaceHigh,
        border: `1px solid ${theme.colors.borderSubtle}`,
        borderRadius: theme.borderRadius.xl,
        padding: theme.spacing.md,
      }}
    >
      {/* Winner poster thumbnail */}
      {session.winnerPoster ? (
        <img
          src={`${TMDB_IMG}${session.winnerPoster}`}
          alt={session.winnerTitle}
          style={{ width: '56px', height: '84px', borderRadius: theme.borderRadius.md, objectFit: 'cover', flexShrink: 0 }}
          onError={(e) => { e.target.style.display = 'none'; }}
        />
      ) : (
        <div style={{ width: '56px', height: '84px', borderRadius: theme.borderRadius.md, background: theme.colors.surfaceMid, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span className="material-symbols-outlined" style={{ color: theme.colors.textSubtle, fontSize: '24px' }}>movie</span>
        </div>
      )}

      {/* Session details */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.sm, marginBottom: '4px', flexWrap: 'wrap' }}>
          <h3 style={{ fontWeight: theme.fontWeight.bold, color: theme.colors.text, fontSize: theme.fontSize.base }}>
            {session.title}
          </h3>
          {session.isArchived && <Badge text="Archived" variant="archived" />}
        </div>
        <p style={{ fontSize: theme.fontSize.sm, color: theme.colors.accent, marginBottom: '4px' }}>
          Winner: {session.winnerTitle || 'N/A'}
        </p>
        <p style={{ fontSize: theme.fontSize.sm, color: theme.colors.textMuted }}>
          {formatDate(session.sessionDate)} · {session.participants?.length || 0} participants
        </p>
      </div>

      {/* Archive action */}
      {!session.isArchived && (
        <Button variant="ghost" size="sm" onClick={() => onArchive(session.sessionId)}>
          <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>archive</span>
          Archive
        </Button>
      )}
    </div>
  );
}
