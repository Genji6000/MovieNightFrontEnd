import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import FriendsPage from './pages/FriendsPage';
import HistoryPage from './pages/HistoryPage';
import ProfilePage from './pages/ProfilePage';
import SessionsListPage from './pages/SessionsListPage';
import CreateSessionPage from './pages/CreateSessionPage';
import VotingRoomPage from './pages/VotingRoomPage';
import MovieSearchPage from './pages/MovieSearchPage';
import MovieBrowsePage from './pages/MovieBrowsePage';

/**
 * Root component — sets up auth/toast context providers and client-side routing.
 * AppLayout (used inside each page) handles protected-route redirects.
 */
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            {/* Public auth pages */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            {/* Protected pages — AppLayout redirects to /login if not authenticated */}
            <Route path="/sessions"     element={<SessionsListPage />} />
            <Route path="/sessions/new" element={<CreateSessionPage />} />
            <Route path="/sessions/:id" element={<VotingRoomPage />} />
            <Route path="/movies/search" element={<MovieSearchPage />} />
            <Route path="/movies/browse" element={<MovieBrowsePage />} />
            <Route path="/friends"      element={<FriendsPage />} />
            <Route path="/history"      element={<HistoryPage />} />
            <Route path="/profile"      element={<ProfilePage />} />

            {/* Default redirect */}
            <Route path="/" element={<Navigate to="/sessions" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
