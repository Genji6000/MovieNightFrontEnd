import React, { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { login } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { theme } from '../styles/theme';
import { getErrorMessage } from '../utils/helpers';

/**
 * Login page — standalone (no sidebar).
 * Matches the Stitch design: centered card on dark cinematic background.
 */
export default function LoginPage() {
  const { token, handleAuthSuccess } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Already logged in — go straight to app
  if (token) return <Navigate to="/friends" replace />;

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await login(form.email, form.password);
      handleAuthSuccess(res.data.token, res.data.user);
      navigate('/friends');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  const pageStyle = {
    minHeight: '100vh',
    background: 'radial-gradient(circle at center, #1f1f1f 0%, #0f0f0f 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.lg,
    position: 'relative',
  };

  const glowStyle = {
    position: 'absolute',
    inset: 0,
    overflow: 'hidden',
    pointerEvents: 'none',
  };

  const cardStyle = {
    position: 'relative',
    zIndex: 10,
    width: '100%',
    maxWidth: '440px',
    background: theme.colors.surfaceHigh,
    border: `1px solid ${theme.colors.textDisabled}`,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xxl,
    boxShadow: '0 24px 64px rgba(0,0,0,0.6)',
  };

  return (
    <div style={pageStyle}>
      {/* Glow blobs matching the design */}
      <div style={glowStyle}>
        <div style={{ position: 'absolute', top: '-96px', left: '-96px', width: '384px', height: '384px', background: theme.colors.accent, opacity: 0.1, filter: 'blur(120px)', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', bottom: '-96px', right: '-96px', width: '384px', height: '384px', background: theme.colors.accent, opacity: 0.05, filter: 'blur(120px)', borderRadius: '50%' }} />
      </div>

      <div style={cardStyle} className="fade-in">
        {/* Branding */}
        <div style={{ textAlign: 'center', marginBottom: theme.spacing.xl }}>
          <div style={{ width: '64px', height: '64px', background: theme.colors.accent, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <span className="material-symbols-outlined" style={{ color: '#fff', fontSize: '32px' }}>movie_filter</span>
          </div>
          <h1 style={{ fontSize: theme.fontSize.xxl, fontWeight: theme.fontWeight.black, color: '#fff', marginBottom: theme.spacing.xs }}>
            Welcome Back
          </h1>
          <p style={{ color: theme.colors.textMuted, fontSize: theme.fontSize.md }}>Ready for another premiere?</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.lg }}>
          <Input
            label="Email Address"
            type="email"
            name="email"
            placeholder="you@cinema.com"
            value={form.email}
            onChange={handleChange}
            icon="mail"
            required
          />
          <Input
            label="Password"
            type="password"
            name="password"
            placeholder="••••••••"
            value={form.password}
            onChange={handleChange}
            icon="lock"
            required
          />

          {error && (
            <p style={{ color: theme.colors.danger, fontSize: theme.fontSize.sm, textAlign: 'center' }}>{error}</p>
          )}

          <Button type="submit" variant="primary" size="lg" fullWidth disabled={loading}>
            {loading ? 'Signing In...' : 'Sign In'}
            {!loading && <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>arrow_forward</span>}
          </Button>
        </form>

        {/* Sign up link */}
        <p style={{ textAlign: 'center', marginTop: theme.spacing.xl, color: theme.colors.textMuted, fontSize: theme.fontSize.md }}>
          Don't have an account?{' '}
          <Link to="/signup" style={{ color: theme.colors.accent, fontWeight: theme.fontWeight.bold }}>Sign up</Link>
        </p>
      </div>
    </div>
  );
}
