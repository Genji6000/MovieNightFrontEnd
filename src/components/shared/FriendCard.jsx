import React from 'react';
import Avatar from '../ui/Avatar';
import Button from '../ui/Button';
import { theme } from '../../styles/theme';

/**
 * Displays a single friend with "Invite to Session" and "Remove" actions.
 * @param {Object} friend - { _id, name, email }
 * @param {function} onInvite - Called with friend object when invite button is clicked
 * @param {function} onRemove - Called with friendshipId when remove is clicked
 * @param {string} friendshipId - The Friendship document ID
 */
export default function FriendCard({ friend, friendshipId, onInvite, onRemove }) {
  const cardStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    background: theme.colors.surfaceHigh,
    border: `1px solid ${theme.colors.borderSubtle}`,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.md,
    transition: 'all 0.15s ease',
  };

  return (
    <div
      style={cardStyle}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'rgba(229,9,20,0.3)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = theme.colors.borderSubtle;
      }}
    >
      {/* Friend info */}
      <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.md }}>
        <Avatar name={friend.name} size="md" />
        <div>
          <p style={{ fontWeight: theme.fontWeight.bold, color: theme.colors.text, fontSize: theme.fontSize.base }}>
            {friend.name}
          </p>
          <p style={{ fontSize: theme.fontSize.sm, color: theme.colors.textMuted }}>{friend.email}</p>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: theme.spacing.sm }}>
        <Button variant="primary" size="sm" onClick={() => onInvite(friend, friendshipId)}>
          <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>play_circle</span>
          Invite
        </Button>
        <Button variant="danger" size="sm" onClick={() => onRemove(friendshipId)}>
          Remove
        </Button>
      </div>
    </div>
  );
}
