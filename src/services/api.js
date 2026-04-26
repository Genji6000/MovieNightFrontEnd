import axios from 'axios';

/** Axios instance pre-configured with the backend base URL */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// Attach JWT from localStorage to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If any response returns 401, clear the token and redirect to login
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── Auth ────────────────────────────────────────────────────────────────────

export const register = (name, email, password) =>
  api.post('/auth/register', { name, email, password });

export const login = (email, password) =>
  api.post('/auth/login', { email, password });

export const getProfile = () =>
  api.get('/auth/profile');

export const searchUsers = (email) =>
  api.get('/auth/search', { params: { email } });

// ─── Friends ─────────────────────────────────────────────────────────────────

export const getFriends = () =>
  api.get('/friends');

export const getPendingRequests = () =>
  api.get('/friends/pending');

export const sendFriendRequest = (recipientId) =>
  api.post('/friends/request', { recipientId });

export const acceptRequest = (friendshipId) =>
  api.put(`/friends/accept/${friendshipId}`);

export const rejectRequest = (friendshipId) =>
  api.put(`/friends/reject/${friendshipId}`);

export const removeFriend = (friendshipId) =>
  api.delete(`/friends/${friendshipId}`);

// ─── Invitations ─────────────────────────────────────────────────────────────

export const sendInvite = (to, sessionId, sessionTitle) =>
  api.post('/invites', { to, sessionId, sessionTitle });

export const getReceivedInvites = () =>
  api.get('/invites/received');

export const getSentInvites = () =>
  api.get('/invites/sent');

export const respondToInvite = (inviteId, status) =>
  api.put(`/invites/${inviteId}`, { status });

// ─── History ─────────────────────────────────────────────────────────────────

export const getSessionHistory = (page = 1, limit = 10) =>
  api.get('/history', { params: { page, limit } });

export const getSessionById = (sessionId) =>
  api.get(`/history/${sessionId}`);

export const archiveSession = (sessionId) =>
  api.put(`/history/${sessionId}/archive`);

// ─── Stats ───────────────────────────────────────────────────────────────────

export const getTopMovies = () =>
  api.get('/stats/top-movies');

export const getUserStats = () =>
  api.get('/stats/me');

// ─── Sessions (Nour's voting feature) ────────────────────────────────────────

export const createSession = (title, settings) =>
  api.post('/sessions', { title, settings });

export const getVotingSession = (sessionId) =>
  api.get(`/sessions/${sessionId}`);

export const getActiveSessions = () =>
  api.get('/sessions/active');

export const getMySessions = (status) =>
  api.get('/sessions/mine', { params: status ? { status } : {} });

export const addMovieToSession = (sessionId, movieData) =>
  api.post(`/sessions/${sessionId}/movies`, movieData);

export const removeMovieFromSession = (sessionId, tmdbId) =>
  api.delete(`/sessions/${sessionId}/movies/${tmdbId}`);

export const joinSession = (sessionId) =>
  api.post(`/sessions/${sessionId}/join`);

export const deleteSession = (sessionId) =>
  api.delete(`/sessions/${sessionId}`);

// ─── Movies (Omar's TMDB service) ────────────────────────────────────────────

export const searchMovies = (query, page = 1) =>
  api.get('/movies/search', { params: { query, page } });

export const getMovieDetails = (tmdbId) =>
  api.get(`/movies/${tmdbId}`);

export const getGenres = () =>
  api.get('/movies/genres');

export const discoverByGenre = (genreId, page = 1) =>
  api.get('/movies/discover', { params: { genreId, page } });

export const getTrending = (timeWindow = 'week') =>
  api.get('/movies/trending', { params: { timeWindow } });

export const addTmdbMovieToSession = (sessionId, tmdbId) =>
  api.post(`/movies/session/${sessionId}`, { tmdbId });

// ─── Streaming Availability (Amr's service) ───────────────────────────────────

export const getWatchProviders = (tmdbId, region = 'US') =>
  api.get(`/movies/${tmdbId}/providers`, { params: { region } });
