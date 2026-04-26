import React from 'react';
import Avatar from '../ui/Avatar';
import { theme } from '../../styles/theme';

const TMDB_PROFILE = 'https://image.tmdb.org/t/p/w185';

/**
 * Horizontal scrollable list of cast members (max 10).
 * Falls back to Avatar with initials when no profile photo is available.
 */
export default function CastList({ cast = [] }) {
  const displayed = cast.slice(0, 10);

  if (displayed.length === 0) return null;

  return (
    <div
      style={{
        display: 'flex',
        gap: theme.spacing.md,
        overflowX: 'auto',
        paddingBottom: '8px',
        scrollbarWidth: 'none',
        msOverflowStyle: 'none',
      }}
    >
      {displayed.map((member) => (
        <div
          key={member.id}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            flexShrink: 0,
            width: '80px',
            gap: '6px',
          }}
        >
          {member.profilePath ? (
            <img
              src={`${TMDB_PROFILE}${member.profilePath}`}
              alt={member.name}
              style={{
                width: '56px',
                height: '56px',
                borderRadius: theme.borderRadius.full,
                objectFit: 'cover',
                border: `1px solid ${theme.colors.border}`,
              }}
            />
          ) : (
            <Avatar name={member.name} size="sm" />
          )}
          <p style={{
            fontSize: '11px',
            fontWeight: theme.fontWeight.bold,
            color: theme.colors.text,
            textAlign: 'center',
            lineHeight: '1.2',
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
          }}>
            {member.name}
          </p>
          <p style={{
            fontSize: '10px',
            color: theme.colors.textMuted,
            textAlign: 'center',
            lineHeight: '1.2',
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
          }}>
            {member.character}
          </p>
        </div>
      ))}
    </div>
  );
}
