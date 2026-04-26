/**
 * Socket Service — manages the Socket.IO client connection.
 *
 * The socket connects to the same server as the REST API (VITE_SOCKET_URL).
 * Auth is handled by passing the JWT token in handshake.auth.token.
 *
 * Usage:
 *   import { connectSocket, emitCastVote } from '../services/socket';
 *   connectSocket(localStorage.getItem('token'));
 */

import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

let socket = null;

// ─── Connection ───────────────────────────────────────────────────────────────

/** Connect to the Socket.IO server with a JWT token */
export function connectSocket(token) {
  if (socket?.connected) return socket;

  socket = io(SOCKET_URL, {
    auth: { token },
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: 5,
  });

  socket.on('connect', () => {
    console.log('[Socket] Connected — id:', socket.id);
  });
  socket.on('connect_error', (err) => {
    console.error('[Socket] Connection error:', err.message);
  });
  socket.on('disconnect', (reason) => {
    console.log('[Socket] Disconnected:', reason);
  });

  return socket;
}

/** Disconnect the socket cleanly */
export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

/** Get the current socket instance (null if not connected) */
export function getSocket() {
  return socket;
}

// ─── Emitters (client → server) ───────────────────────────────────────────────

export function emitJoinSession(sessionId) {
  socket?.emit('join-session', { sessionId });
}

export function emitLeaveSession(sessionId) {
  socket?.emit('leave-session', { sessionId });
}

export function emitCastVote(sessionId, tmdbId) {
  socket?.emit('cast-vote', { sessionId, tmdbId });
}

export function emitChangeVote(sessionId, newTmdbId) {
  socket?.emit('change-vote', { sessionId, newTmdbId });
}

export function emitStartVoting(sessionId) {
  socket?.emit('start-voting', { sessionId });
}

export function emitCloseSession(sessionId) {
  socket?.emit('close-session', { sessionId });
}
