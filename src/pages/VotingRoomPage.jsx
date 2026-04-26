import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import MovieCard from '../components/session/MovieCard';
import VoteBar from '../components/session/VoteBar';
import TimerDisplay from '../components/session/TimerDisplay';
import ParticipantList from '../components/session/ParticipantList';
import TieBreakResult from '../components/session/TieBreakResult';
import { getVotingSession, addMovieToSession, removeMovieFromSession } from '../services/api';
import {
  connectSocket, emitJoinSession, emitLeaveSession,
  emitCastVote, emitChangeVote, emitStartVoting, emitCloseSession,
} from '../services/socket';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../hooks/useAuth';
import { theme } from '../styles/theme';

export default function VotingRoomPage() {
  const { id: sessionId } = useParams();
  const navigate          = useNavigate();
  const { showToast }     = useToast();
  const { user }          = useAuth();

  const [session,      setSession]      = useState(null);
  const [loading,      setLoading]      = useState(true);
  const [isConnected,  setIsConnected]  = useState(false);
  const [liveResults,  setLiveResults]  = useState({});   // tmdbId → count
  const [closedData,   setClosedData]   = useState(null); // { winner, finalResults }

  const userId = user?.userId || user?._id;

  // ── Load session ────────────────────────────────────────────────────────────
  useEffect(() => {
    async function load() {
      try {
        const res = await getVotingSession(sessionId);
        const s   = res.data.session;
        setSession(s);
        const init = {};
        s.shortlist.forEach((m) => {
          init[m.tmdbId] = Array.isArray(m.votes) ? m.votes.length : (m.votes ?? 0);
        });
        setLiveResults(init);
      } catch {
        showToast('Session not found', 'error');
        navigate('/sessions');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [sessionId]);

  // ── Socket events ───────────────────────────────────────────────────────────
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token || !sessionId) return;

    const sock = connectSocket(token);

    const onConnect    = () => setIsConnected(true);
    const onDisconnect = () => setIsConnected(false);

    const onSessionState = ({ session: s }) => {
      // Deduplicate participants by userId — safety net for any race-condition data in DB
      const seen = new Set();
      s.participants = s.participants.filter((p) => {
        if (seen.has(p.userId)) return false;
        seen.add(p.userId);
        return true;
      });
      setSession(s);
      const c = {};
      s.shortlist.forEach((m) => { c[m.tmdbId] = Array.isArray(m.votes) ? m.votes.length : (m.votes ?? 0); });
      setLiveResults(c);
    };

    const onVoteUpdate = ({ results }) => {
      const c = {};
      results.forEach((r) => { c[r.tmdbId] = r.votes; });
      setLiveResults(c);
    };

    const onParticipantJoined = ({ userId: uid, name }) => {
      setSession((prev) => {
        if (!prev || prev.participants.some((p) => p.userId === uid)) return prev;
        return { ...prev, participants: [...prev.participants, { userId: uid, name, hasVoted: false }] };
      });
    };

    const onParticipantLeft = ({ userId: uid }) => {
      setSession((prev) => prev ? { ...prev, participants: prev.participants.filter((p) => p.userId !== uid) } : prev);
    };

    const onVotingStarted = ({ timerEndsAt, session: s }) => {
      if (s) setSession(s);
      else   setSession((prev) => prev ? { ...prev, status: 'voting', timerEndsAt } : prev);
    };

    const onSessionClosed = ({ winner, finalResults }) => {
      setSession((prev) => prev ? { ...prev, status: 'closed', winner } : prev);
      setClosedData({ winner, finalResults });
    };

    const onError = ({ message }) => showToast(message, 'error');

    sock.on('connect',           onConnect);
    sock.on('disconnect',        onDisconnect);
    sock.on('session-state',     onSessionState);
    sock.on('vote-update',       onVoteUpdate);
    sock.on('participant-joined',onParticipantJoined);
    sock.on('participant-left',  onParticipantLeft);
    sock.on('voting-started',    onVotingStarted);
    sock.on('session-closed',    onSessionClosed);
    sock.on('error',             onError);

    emitJoinSession(sessionId);
    setIsConnected(sock.connected);

    return () => {
      emitLeaveSession(sessionId);
      sock.off('connect',           onConnect);
      sock.off('disconnect',        onDisconnect);
      sock.off('session-state',     onSessionState);
      sock.off('vote-update',       onVoteUpdate);
      sock.off('participant-joined',onParticipantJoined);
      sock.off('participant-left',  onParticipantLeft);
      sock.off('voting-started',    onVotingStarted);
      sock.off('session-closed',    onSessionClosed);
      sock.off('error',             onError);
    };
  }, [sessionId]);

  const isHost       = session?.hostId === userId;
  const userVotedFor = session?.shortlist?.find(
    (m) => Array.isArray(m.votes) && m.votes.includes(userId)
  )?.tmdbId ?? null;
  const totalVotes   = Object.values(liveResults).reduce((a, b) => a + b, 0);

  if (loading) {
    return (
      <AppLayout title="Voting Room">
        <div style={{ textAlign: 'center', padding: theme.spacing.xxl, color: 'rgba(255,255,255,0.4)' }}>
          Loading…
        </div>
      </AppLayout>
    );
  }
  if (!session) return null;

  return (
    <AppLayout title={session.status === 'closed' ? 'Session Results' : 'Voting Room'}>
      {/* Reconnecting banner */}
      {!isConnected && (
        <div style={{
          background:   theme.colors.warning,
          color:        '#000',
          textAlign:    'center',
          padding:      '8px',
          fontSize:     theme.fontSize.sm,
          fontWeight:   theme.fontWeight.bold,
          borderRadius: theme.borderRadius.md,
          marginBottom: theme.spacing.md,
        }}>
          Reconnecting to live session…
        </div>
      )}

      {session.status === 'waiting' && (
        <WaitingPanel
          session={session}
          sessionId={sessionId}
          isHost={isHost}
          onStartVoting={() => emitStartVoting(sessionId)}
          setSession={setSession}
          showToast={showToast}
        />
      )}

      {session.status === 'voting' && (
        <VotingPanel
          session={session}
          isHost={isHost}
          userId={userId}
          userVotedFor={userVotedFor}
          liveResults={liveResults}
          totalVotes={totalVotes}
          sessionId={sessionId}
          onVote={(tmdbId) => emitCastVote(sessionId, tmdbId)}
          onChangeVote={(tmdbId) => emitChangeVote(sessionId, tmdbId)}
          onCloseSession={() => emitCloseSession(sessionId)}
        />
      )}

      {session.status === 'closed' && (
        <ClosedPanel
          session={session}
          closedData={closedData}
          liveResults={liveResults}
          onBack={() => navigate('/sessions')}
        />
      )}
    </AppLayout>
  );
}

// ─── Waiting Panel ────────────────────────────────────────────────────────────
function WaitingPanel({ session, sessionId, isHost, onStartVoting, setSession, showToast }) {
  const navigate = useNavigate();

  async function handleRemove(tmdbId) {
    try {
      const res = await removeMovieFromSession(sessionId, tmdbId);
      setSession(res.data.session);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to remove', 'error');
    }
  }

  const canStart = session.shortlist.length >= 2;


  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px', alignItems: 'start' }}>
      {/* Left: Shortlist */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '28px', fontWeight: theme.fontWeight.bold, color: '#fff', letterSpacing: '-0.01em' }}>
            Movie Shortlist{' '}
            <span style={{ color: 'rgba(255,255,255,0.4)', fontWeight: 400 }}>
              ({session.shortlist.length}/{session.settings.maxMovies})
            </span>
          </h2>
          {isHost && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: theme.colors.accent }}>
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>info</span>
              <span style={{ fontSize: '12px' }}>Host can start voting anytime</span>
            </div>
          )}
        </div>

        {/* Movie cards */}
        {session.shortlist.map((m) => (
          <MovieCard
            key={m.tmdbId}
            movie={{ ...m, votes: Array.isArray(m.votes) ? m.votes.length : (m.votes ?? 0) }}
            sessionStatus="waiting"
            isHost={isHost}
            onRemove={handleRemove}
          />
        ))}

        {/* Add movies area — host only, navigates to Search Movies page */}
        {isHost && session.shortlist.length < session.settings.maxMovies && (
          <div
            onClick={() => navigate('/movies/search')}
            style={{
              border:        '2px dashed rgba(255,255,255,0.1)',
              borderRadius:  '12px',
              padding:       '32px',
              display:       'flex',
              flexDirection: 'column',
              alignItems:    'center',
              gap:           '12px',
              cursor:        'pointer',
              transition:    'border-color 0.2s, background 0.2s',
              marginBottom:  '16px',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'rgba(229,9,20,0.4)';
              e.currentTarget.style.background  = 'rgba(255,255,255,0.02)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
              e.currentTarget.style.background  = 'transparent';
            }}
          >
            <div style={{
              width: '48px', height: '48px', borderRadius: '50%',
              background: 'rgba(255,255,255,0.05)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span className="material-symbols-outlined" style={{ color: 'rgba(255,255,255,0.4)', fontSize: '24px' }}>search</span>
            </div>
            <p style={{ fontWeight: theme.fontWeight.bold, color: 'rgba(255,255,255,0.4)', fontSize: '14px' }}>
              Add Movies from Search
            </p>
            <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.25)' }}>
              Browse &amp; search TMDB to find movies
            </p>
          </div>
        )}

        {/* Start Voting */}
        {isHost && (
          <div style={{ paddingTop: '32px' }}>
            <button
              onClick={onStartVoting}
              disabled={!canStart}
              style={{
                width:         '100%',
                padding:       '20px',
                background:    canStart ? theme.colors.accent : theme.colors.accent,
                color:         '#fff',
                border:        'none',
                borderRadius:  '12px',
                fontSize:      '20px',
                fontWeight:    theme.fontWeight.semibold,
                cursor:        canStart ? 'pointer' : 'not-allowed',
                opacity:       canStart ? 1 : 0.5,
                display:       'flex',
                alignItems:    'center',
                justifyContent:'center',
                gap:           '12px',
                transition:    'opacity 0.2s, transform 0.1s',
              }}
              onMouseDown={(e) => { if (canStart) e.currentTarget.style.transform = 'scale(0.98)'; }}
              onMouseUp={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '28px' }}>play_circle</span>
              Start Voting
            </button>
            {!canStart && (
              <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '12px', color: 'rgba(255,255,255,0.3)' }}>
                Need at least 2 movies to begin voting session
              </p>
            )}
          </div>
        )}
      </div>

      {/* Right: Session Info sidebar */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Session Info card */}
        <div style={{ background: theme.colors.surfaceMid, border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', overflow: 'hidden' }}>
          <div style={{ padding: '24px', background: 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, transparent 100%)' }}>
            <h3 style={{ fontSize: '20px', fontWeight: theme.fontWeight.semibold, color: '#fff', marginBottom: '16px' }}>
              Session Info
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '8px' }}>
                  Room Title
                </p>
                <p style={{ fontSize: '18px', color: '#fff', fontWeight: theme.fontWeight.bold }}>{session.title}</p>
              </div>
              <div>
                <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '8px' }}>
                  Session Code
                </p>
                <div style={{
                  display:      'flex', alignItems: 'center', gap: '8px',
                  background:   '#0F0F0F', padding: '12px',
                  borderRadius: theme.borderRadius.md, border: '1px solid rgba(255,255,255,0.05)',
                }}>
                  <span style={{ fontSize: '20px', fontWeight: theme.fontWeight.black, color: theme.colors.accent, letterSpacing: '0.1em', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {session.sessionId.split('-')[0].toUpperCase()}
                  </span>
                  <button
                    onClick={() => { navigator.clipboard.writeText(session.sessionId); showToast('Code copied!', 'success'); }}
                    style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', padding: '4px', borderRadius: '4px', display: 'flex', alignItems: 'center' }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>content_copy</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Participants */}
          <div style={{ padding: '24px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            <ParticipantList participants={session.participants} hostId={session.hostId} mode="waiting" />
          </div>

          {/* Settings */}
          <div style={{ padding: '24px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            <p style={{ fontSize: '12px', fontWeight: theme.fontWeight.bold, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '16px' }}>
              Session Settings
            </p>
            <SettingRow icon="timer"               label="Voting Timer"      value={`${session.settings.timerDuration / 60} min`} />
            <SettingRow icon="edit_square"         label="Vote Changes"      value={session.settings.allowVoteChange ? 'Enabled' : 'Disabled'} highlight={session.settings.allowVoteChange} />
            <SettingRow icon="format_list_numbered" label="Max Movies"       value={session.settings.maxMovies} />
          </div>
        </div>

        {/* Quick Actions */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <QuickAction icon="share"  label="Invite" onClick={() => { navigator.clipboard.writeText(session.sessionId); }} iconHoverColor={theme.colors.accent} />
          <QuickAction icon="logout" label="Leave"  onClick={() => navigate('/sessions')} iconHoverColor={theme.colors.danger} />
        </div>
      </div>
    </div>
  );
}

// ─── Voting Panel ─────────────────────────────────────────────────────────────
function VotingPanel({ session, isHost, userId, userVotedFor, liveResults, totalVotes, sessionId, onVote, onChangeVote, onCloseSession }) {
  const votedForMovie = session.shortlist.find((m) => m.tmdbId === userVotedFor);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '7fr 5fr', gap: '24px', alignItems: 'start' }}>
      {/* Left: Timer + movie cards + confirmation */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Circular countdown */}
        <TimerDisplay
          endsAt={session.timerEndsAt}
          totalSecs={session.settings.timerDuration}
          onExpired={() => {}}
        />

        {/* Movie cards — voting layout */}
        <div>
          {session.shortlist.map((m) => (
            <MovieCard
              key={m.tmdbId}
              movie={{ ...m, votes: liveResults[m.tmdbId] ?? 0 }}
              sessionStatus="voting"
              userVotedFor={userVotedFor}
              onVote={onVote}
              onChangeVote={onChangeVote}
            />
          ))}
        </div>

        {/* Voted confirmation bar */}
        {userVotedFor && (
          <div style={{
            background:   'linear-gradient(to right, #E50914, #80050b)',
            borderRadius: '12px',
            padding:      '16px',
            display:      'flex',
            alignItems:   'center',
            justifyContent:'space-between',
            boxShadow:    '0 8px 32px rgba(229,9,20,0.3)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span className="material-symbols-outlined" style={{ color: '#fff', fontSize: '24px' }}>check_circle</span>
              <span style={{ fontWeight: theme.fontWeight.bold, fontSize: '14px', color: '#fff', letterSpacing: '0.05em' }}>
                You voted for "{votedForMovie?.title}"
              </span>
            </div>
            <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.8)' }}>
              Wait for others to finish…
            </span>
          </div>
        )}
      </div>

      {/* Right: Live results + participants + host actions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Live results */}
        <div style={{
          background:   theme.colors.surfaceLow,
          borderRadius: '12px',
          padding:      '24px',
          border:       '1px solid #333333',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{
                width: '8px', height: '8px', borderRadius: '50%',
                background: theme.colors.accent,
                animation:  'pulse-red 2s cubic-bezier(0.4,0,0.6,1) infinite',
              }} />
              <h2 style={{ fontSize: '20px', fontWeight: theme.fontWeight.semibold, color: '#fff' }}>
                Live Results
              </h2>
            </div>
            <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>
              {totalVotes} Votes Cast
            </span>
          </div>

          {session.shortlist.map((m, i) => {
            const count  = liveResults[m.tmdbId] ?? 0;
            const maxCnt = Math.max(...Object.values(liveResults), 0);
            return (
              <VoteBar
                key={m.tmdbId}
                mode="live"
                movieTitle={m.title}
                voteCount={count}
                totalVotes={totalVotes}
                isWinner={count > 0 && count === maxCnt}
              />
            );
          })}
        </div>

        {/* Active voters */}
        <div style={{ background: theme.colors.surfaceMid, borderRadius: '12px', padding: '16px', border: '1px solid #333333' }}>
          <ParticipantList participants={session.participants} hostId={session.hostId} mode="voting" />
        </div>

        {/* Host: end voting */}
        {isHost && (
          <div style={{ paddingTop: '24px', borderTop: '1px solid #333333' }}>
            <button
              onClick={onCloseSession}
              style={{
                width:         '100%',
                padding:       '16px',
                border:        `1px solid ${theme.colors.accent}`,
                color:         theme.colors.accent,
                background:    'transparent',
                borderRadius:  '12px',
                fontWeight:    theme.fontWeight.bold,
                fontSize:      '14px',
                letterSpacing: '0.05em',
                cursor:        'pointer',
                display:       'flex',
                alignItems:    'center',
                justifyContent:'center',
                gap:           '8px',
                transition:    'background 0.15s, transform 0.1s',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(229,9,20,0.05)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
              onMouseDown={(e) => { e.currentTarget.style.transform = 'scale(0.98)'; }}
              onMouseUp={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
            >
              <span className="material-symbols-outlined">timer_off</span>
              End Voting Now
            </button>
            <p style={{ textAlign: 'center', fontSize: '10px', color: 'rgba(255,255,255,0.3)', marginTop: '16px', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
              Host Privileges Only
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Closed / Results Panel ───────────────────────────────────────────────────
function ClosedPanel({ session, closedData, liveResults, onBack }) {
  const winner  = closedData?.winner || session?.winner;
  const results = closedData?.finalResults || session?.shortlist?.map((m) => ({
    ...m, votes: liveResults[m.tmdbId] ?? 0,
  }));

  const isTie      = winner?.method === 'tiebreaker';
  const totalVotes = (results || []).reduce((s, m) => s + (m.votes ?? 0), 0);
  const topVotes   = results?.[0]?.votes ?? 0;
  const tiedMovies = isTie ? (results || []).filter((m) => m.votes === topVotes && topVotes > 0) : [];

  const sorted = [...(results || [])].sort((a, b) => (b.votes ?? 0) - (a.votes ?? 0));

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '40px' }}>

      {/* Winner section */}
      <section style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <div style={{ position: 'relative', marginBottom: '24px' }}>
          {/* "Winner!" pill above poster */}
          <div style={{
            position:     'absolute',
            top:          '-12px',
            left:         '50%',
            transform:    'translateX(-50%)',
            zIndex:       10,
            background:   '#f59e0b',
            color:        '#000',
            fontWeight:   theme.fontWeight.bold,
            padding:      '4px 24px',
            borderRadius: '9999px',
            fontSize:     '12px',
            textTransform:'uppercase',
            letterSpacing:'0.05em',
            boxShadow:    '0 4px 16px rgba(245,158,11,0.2)',
            whiteSpace:   'nowrap',
          }}>
            Winner!
          </div>

          <div style={{
            width:        '256px',
            height:       '384px',
            borderRadius: '12px',
            border:       '4px solid #f59e0b',
            overflow:     'hidden',
            boxShadow:    '0 0 30px rgba(245,158,11,0.4)',
          }}>
            {winner?.posterUrl
              ? <img src={winner.posterUrl} alt={winner.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : <div style={{ width: '100%', height: '100%', background: theme.colors.surfaceHigh, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '64px', color: 'rgba(255,255,255,0.2)' }}>movie</span>
                </div>
            }
          </div>
        </div>

        <h2 style={{ fontSize: '48px', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em', lineHeight: 1.1, marginBottom: '8px' }}>
          {winner?.title}
        </h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: theme.colors.accent, fontWeight: theme.fontWeight.bold }}>
          <span className="material-symbols-outlined" style={{ fontSize: '20px', fontVariationSettings: "'FILL' 1" }}>stars</span>
          <span>Won by {winner?.method === 'tiebreaker' ? 'tiebreaker' : `majority (${winner ? sorted[0]?.votes ?? 0 : 0} votes)`}</span>
        </div>
      </section>

      {/* Tiebreaker notice */}
      {isTie && tiedMovies.length > 0 && (
        <TieBreakResult tiedMovies={tiedMovies} winner={winner} />
      )}

      {/* Final standings */}
      <section style={{ background: '#1F1F1F', borderRadius: '12px', padding: '32px', border: '1px solid #333333' }}>
        <h3 style={{ fontSize: '24px', fontWeight: theme.fontWeight.semibold, color: '#fff', marginBottom: '32px' }}>
          Final Standings
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {sorted.map((m, i) => (
            <VoteBar
              key={m.tmdbId}
              mode="results"
              rank={i + 1}
              movieTitle={m.title}
              voteCount={m.votes ?? 0}
              totalVotes={totalVotes}
              posterUrl={m.posterUrl}
              isWinner={m.tmdbId === winner?.tmdbId}
            />
          ))}
        </div>
      </section>

      {/* Back button */}
      <footer style={{ display: 'flex', justifyContent: 'center', paddingTop: '32px' }}>
        <button
          onClick={onBack}
          style={{
            display:       'flex',
            alignItems:    'center',
            gap:           '12px',
            padding:       '16px 32px',
            borderRadius:  '9999px',
            border:        '1px solid rgba(255,255,255,0.2)',
            background:    'transparent',
            color:         '#fff',
            fontWeight:    theme.fontWeight.bold,
            fontSize:      '14px',
            cursor:        'pointer',
            letterSpacing: '0.05em',
            transition:    'background 0.2s, border-color 0.2s, transform 0.1s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.borderColor = '#fff'; e.currentTarget.querySelector('[data-arrow]').style.transform = 'translateX(-4px)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)'; e.currentTarget.querySelector('[data-arrow]').style.transform = 'translateX(0)'; }}
          onMouseDown={(e) => { e.currentTarget.style.transform = 'scale(0.95)'; }}
          onMouseUp={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
        >
          <span data-arrow className="material-symbols-outlined" style={{ fontSize: '20px', transition: 'transform 0.2s' }}>arrow_back</span>
          Back to Sessions
        </button>
      </footer>
    </div>
  );
}

// ─── Small helpers ─────────────────────────────────────────────────────────────
function SettingRow({ icon, label, value, highlight }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'rgba(255,255,255,0.6)' }}>
        <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>{icon}</span>
        <span style={{ fontSize: '12px' }}>{label}</span>
      </div>
      <span style={{ fontSize: '12px', fontWeight: theme.fontWeight.bold, color: highlight ? theme.colors.success : '#fff' }}>
        {value}
      </span>
    </div>
  );
}

function QuickAction({ icon, label, onClick, iconHoverColor }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        padding:       '16px',
        background:    theme.colors.surfaceMid,
        border:        '1px solid rgba(255,255,255,0.05)',
        borderRadius:  '12px',
        display:       'flex',
        flexDirection: 'column',
        alignItems:    'center',
        gap:           '8px',
        cursor:        'pointer',
        color:         hovered ? '#fff' : 'rgba(255,255,255,0.4)',
        transition:    'background 0.15s, color 0.15s',
      }}
    >
      <span
        className="material-symbols-outlined"
        style={{ color: hovered ? iconHoverColor : 'rgba(255,255,255,0.4)', transition: 'color 0.15s', fontSize: '22px' }}
      >
        {icon}
      </span>
      <span style={{ fontSize: '10px', fontWeight: theme.fontWeight.bold, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
        {label}
      </span>
    </button>
  );
}
