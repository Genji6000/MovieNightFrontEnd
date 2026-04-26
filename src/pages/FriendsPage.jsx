import React, { useState, useEffect } from 'react';
import AppLayout from '../components/layout/AppLayout';
import FriendCard from '../components/shared/FriendCard';
import Avatar from '../components/ui/Avatar';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import Loader from '../components/ui/Loader';
import { useToast } from '../context/ToastContext';
import { theme } from '../styles/theme';
import {
  getFriends, getPendingRequests, searchUsers,
  sendFriendRequest, acceptRequest, rejectRequest,
  removeFriend, sendInvite, getMySessions, createSession,
} from '../services/api';
import { getErrorMessage } from '../utils/helpers';

/**
 * Friends page — search, add, manage friends, and send session invites.
 */
export default function FriendsPage() {
  const { showToast } = useToast();

  const [friends, setFriends] = useState([]);
  const [pending, setPending] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);

  // Invite modal state
  const [inviteModal,    setInviteModal]    = useState({ open: false, friend: null });
  const [mySessions,     setMySessions]     = useState([]);
  const [sessionsLoading,setSessionsLoading]= useState(false);
  const [selectedSession,setSelectedSession]= useState(null);  // existing session picked
  const [newTitle,       setNewTitle]       = useState('');    // title for a brand-new session
  const [creating,       setCreating]       = useState(false);
  const [inviteView,     setInviteView]     = useState('pick'); // 'pick' | 'create'

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [fr, pe] = await Promise.all([getFriends(), getPendingRequests()]);
      setFriends(fr.data.friends);
      setPending(pe.data.requests);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch(e) {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchLoading(true);
    try {
      const res = await searchUsers(searchQuery);
      setSearchResults(res.data.users);
      if (res.data.users.length === 0) showToast('No users found matching that email', 'info');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSearchLoading(false);
    }
  }

  async function handleAddFriend(recipientId) {
    try {
      await sendFriendRequest(recipientId);
      showToast('Friend request sent!', 'success');
      setSearchResults([]);
      setSearchQuery('');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  }

  async function handleAccept(friendshipId) {
    try {
      await acceptRequest(friendshipId);
      showToast('Friend request accepted!', 'success');
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  }

  async function handleReject(friendshipId) {
    try {
      await rejectRequest(friendshipId);
      showToast('Request declined', 'info');
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  }

  async function handleRemove(friendshipId) {
    try {
      await removeFriend(friendshipId);
      showToast('Friend removed', 'success');
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  }

  // Open modal and load the user's active/waiting sessions
  async function openInviteModal(friend) {
    setInviteModal({ open: true, friend });
    setSelectedSession(null);
    setNewTitle('');
    setInviteView('pick');
    setSessionsLoading(true);
    try {
      const res = await getMySessions('waiting');
      setMySessions(res.data.sessions || []);
    } catch {
      setMySessions([]);
    } finally {
      setSessionsLoading(false);
    }
  }

  function closeInviteModal() {
    setInviteModal({ open: false, friend: null });
    setSelectedSession(null);
    setNewTitle('');
    setInviteView('pick');
  }

  // Send invite using an already-selected session
  async function handleInviteExisting() {
    if (!selectedSession) return;
    try {
      await sendInvite(inviteModal.friend._id, selectedSession.sessionId, selectedSession.title);
      showToast(`Invited ${inviteModal.friend.name} to "${selectedSession.title}"!`, 'success');
      closeInviteModal();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  }

  // Create a new session then immediately send the invite
  async function handleCreateAndInvite(e) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setCreating(true);
    try {
      const res = await createSession(newTitle.trim(), {});
      const session = res.data.session;
      await sendInvite(inviteModal.friend._id, session.sessionId, session.title);
      showToast(`Session created & ${inviteModal.friend.name} invited!`, 'success');
      closeInviteModal();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setCreating(false);
    }
  }

  const sectionTitle = (text) => (
    <h3 style={{ fontSize: theme.fontSize.xs, fontWeight: theme.fontWeight.bold, color: theme.colors.textSubtle, textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: theme.spacing.md }}>
      {text}
    </h3>
  );

  return (
    <AppLayout title="My Friends">
      <div style={{ maxWidth: '900px' }}>
        {/* Search */}
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: theme.spacing.sm, marginBottom: theme.spacing.xl }}>
          <Input
            placeholder="Search users by email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            icon="search"
            style={{ flex: 1 }}
          />
          <Button type="submit" variant="primary" size="md" disabled={searchLoading}>
            {searchLoading ? 'Searching...' : 'Search'}
          </Button>
        </form>

        {/* Search results */}
        {searchResults.length > 0 && (
          <div style={{ marginBottom: theme.spacing.xl }}>
            {sectionTitle('Search Results')}
            <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.sm }}>
              {searchResults.map((u) => (
                <div key={u._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: theme.colors.surfaceHigh, border: `1px solid ${theme.colors.borderSubtle}`, borderRadius: theme.borderRadius.xl, padding: theme.spacing.md }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.md }}>
                    <Avatar name={u.name} size="md" />
                    <div>
                      <p style={{ fontWeight: theme.fontWeight.bold, color: theme.colors.text }}>{u.name}</p>
                      <p style={{ fontSize: theme.fontSize.sm, color: theme.colors.textMuted }}>{u.email}</p>
                    </div>
                  </div>
                  <Button variant="primary" size="sm" onClick={() => handleAddFriend(u._id)}>
                    <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>person_add</span>
                    Add
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pending requests */}
        {pending.length > 0 && (
          <div style={{ marginBottom: theme.spacing.xl }}>
            {sectionTitle(`Incoming Requests (${pending.length})`)}
            <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.sm }}>
              {pending.map((req) => (
                <div key={req._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: theme.colors.surfaceHigh, border: `1px solid rgba(229,9,20,0.2)`, borderRadius: theme.borderRadius.xl, padding: theme.spacing.md }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.md }}>
                    <Avatar name={req.requester.name} size="md" />
                    <div>
                      <p style={{ fontWeight: theme.fontWeight.bold, color: theme.colors.text }}>{req.requester.name}</p>
                      <p style={{ fontSize: theme.fontSize.sm, color: theme.colors.textMuted }}>{req.requester.email}</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: theme.spacing.sm }}>
                    <Button variant="primary" size="sm" onClick={() => handleAccept(req._id)}>Accept</Button>
                    <Button variant="secondary" size="sm" onClick={() => handleReject(req._id)}>Decline</Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Friends list */}
        <div>
          {sectionTitle(`Friends (${friends.length})`)}
          {loading ? (
            <Loader fullPage size="md" />
          ) : friends.length === 0 ? (
            <div style={{ textAlign: 'center', padding: `${theme.spacing.xxl} 0`, color: theme.colors.textMuted }}>
              <span className="material-symbols-outlined" style={{ fontSize: '48px', display: 'block', marginBottom: theme.spacing.md }}>group</span>
              <p>You haven't added any friends yet. Search for friends above!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.sm }}>
              {friends.map(({ friendshipId, friend }) => (
                <FriendCard
                  key={friendshipId}
                  friend={friend}
                  friendshipId={friendshipId}
                  onInvite={(f) => openInviteModal(f)}
                  onRemove={handleRemove}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Invite modal */}
      <Modal isOpen={inviteModal.open} onClose={closeInviteModal} title={`Invite ${inviteModal.friend?.name}`}>

        {/* Tab switcher */}
        <div style={{ display: 'flex', gap: '4px', background: theme.colors.surfaceLow, borderRadius: theme.borderRadius.md, padding: '4px', marginBottom: theme.spacing.lg }}>
          {['pick', 'create'].map((view) => (
            <button
              key={view}
              onClick={() => setInviteView(view)}
              style={{
                flex: 1, padding: '8px', border: 'none', cursor: 'pointer',
                borderRadius: theme.borderRadius.sm, fontSize: theme.fontSize.sm,
                fontWeight: theme.fontWeight.bold, transition: 'all 0.15s',
                background: inviteView === view ? theme.colors.surfaceHigh : 'transparent',
                color: inviteView === view ? theme.colors.text : theme.colors.textMuted,
              }}
            >
              {view === 'pick' ? 'Select Session' : 'Create New'}
            </button>
          ))}
        </div>

        {/* ── Pick existing session ── */}
        {inviteView === 'pick' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.sm }}>
            {sessionsLoading ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: theme.spacing.xl }}>
                <Loader />
              </div>
            ) : mySessions.length === 0 ? (
              <div style={{ textAlign: 'center', padding: theme.spacing.xl, color: theme.colors.textMuted }}>
                <span className="material-symbols-outlined" style={{ fontSize: '36px', display: 'block', marginBottom: theme.spacing.sm }}>movie_filter</span>
                <p style={{ fontSize: theme.fontSize.sm }}>You have no open sessions.</p>
                <p style={{ fontSize: theme.fontSize.sm }}>Switch to <strong>Create New</strong> to start one.</p>
              </div>
            ) : (
              <>
                <p style={{ fontSize: theme.fontSize.sm, color: theme.colors.textMuted, marginBottom: '4px' }}>
                  Pick a session to invite {inviteModal.friend?.name} to:
                </p>
                {mySessions.map((s) => (
                  <button
                    key={s.sessionId}
                    onClick={() => setSelectedSession(s)}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '12px 16px', border: `1px solid`,
                      borderColor: selectedSession?.sessionId === s.sessionId ? theme.colors.accent : theme.colors.border,
                      borderRadius: theme.borderRadius.md, background: selectedSession?.sessionId === s.sessionId ? `${theme.colors.accent}15` : theme.colors.surfaceLow,
                      cursor: 'pointer', transition: 'all 0.15s', textAlign: 'left', width: '100%',
                    }}
                  >
                    <div>
                      <p style={{ fontWeight: theme.fontWeight.bold, color: theme.colors.text, fontSize: theme.fontSize.base }}>{s.title}</p>
                      <p style={{ fontSize: theme.fontSize.sm, color: theme.colors.textMuted, marginTop: '2px' }}>
                        {s.shortlist?.length || 0} movies · {s.participants?.length || 0} participants
                      </p>
                    </div>
                    {selectedSession?.sessionId === s.sessionId && (
                      <span className="material-symbols-outlined" style={{ color: theme.colors.accent, fontSize: '20px' }}>check_circle</span>
                    )}
                  </button>
                ))}
                <div style={{ display: 'flex', gap: theme.spacing.sm, marginTop: theme.spacing.sm }}>
                  <Button type="button" variant="secondary" fullWidth onClick={closeInviteModal}>Cancel</Button>
                  <Button type="button" variant="primary" fullWidth onClick={handleInviteExisting} disabled={!selectedSession}>
                    Send Invite
                  </Button>
                </div>
              </>
            )}
          </div>
        )}

        {/* ── Create new session ── */}
        {inviteView === 'create' && (
          <form onSubmit={handleCreateAndInvite} style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.md }}>
            <p style={{ fontSize: theme.fontSize.sm, color: theme.colors.textMuted }}>
              A new session will be created and {inviteModal.friend?.name} will be invited automatically.
            </p>
            <Input
              label="Session Title"
              placeholder="e.g. Friday Movie Night"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              icon="local_movies"
              required
            />
            <div style={{ display: 'flex', gap: theme.spacing.sm }}>
              <Button type="button" variant="secondary" fullWidth onClick={closeInviteModal}>Cancel</Button>
              <Button type="submit" variant="primary" fullWidth disabled={creating || !newTitle.trim()}>
                {creating ? 'Creating...' : 'Create & Invite'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </AppLayout>
  );
}
