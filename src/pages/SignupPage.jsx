import React, { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { register } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { theme } from '../styles/theme';
import { getErrorMessage } from '../utils/helpers';

/**
 * Signup page — standalone (no sidebar).
 * Validates that passwords match before submitting to the API.
 */
export default function SignupPage() {
  const { token, handleAuthSuccess } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  if (token) return <Navigate to="/friends" replace />;

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target.name]: '' }));
  }

  function validate() {
    const errs = {};
    if (!form.name.trim() || form.name.length < 2) errs.name = 'Name must be at least 2 characters';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Enter a valid email address';
    if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirm) errs.confirm = 'Passwords do not match';
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setApiError('');

    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setLoading(true);
    try {
      const res = await register(form.name, form.email, form.password);
      handleAuthSuccess(res.data.token, res.data.user);
      navigate('/friends');
    } catch (err) {
      setApiError(getErrorMessage(err));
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
  };

  const cardStyle = {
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
      <div style={cardStyle} className="fade-in">
        {/* Branding */}
        <div style={{ textAlign: 'center', marginBottom: theme.spacing.xl }}>
          <div style={{ width: '64px', height: '64px', background: theme.colors.accent, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <span className="material-symbols-outlined" style={{ color: '#fff', fontSize: '32px' }}>movie_filter</span>
          </div>
          <h1 style={{ fontSize: theme.fontSize.xxl, fontWeight: theme.fontWeight.black, color: '#fff', marginBottom: theme.spacing.xs }}>
            Join Movie Night
          </h1>
          <p style={{ color: theme.colors.textMuted, fontSize: theme.fontSize.md }}>Create your cinema account</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.md }}>
          <Input label="Full Name" type="text" name="name" placeholder="Amr Mohamed" value={form.name} onChange={handleChange} icon="person" error={errors.name} required />
          <Input label="Email Address" type="email" name="email" placeholder="you@cinema.com" value={form.email} onChange={handleChange} icon="mail" error={errors.email} required />
          <Input label="Password" type="password" name="password" placeholder="Min. 6 characters" value={form.password} onChange={handleChange} icon="lock" error={errors.password} required />
          <Input label="Confirm Password" type="password" name="confirm" placeholder="Repeat password" value={form.confirm} onChange={handleChange} icon="lock" error={errors.confirm} required />

          {apiError && (
            <p style={{ color: theme.colors.danger, fontSize: theme.fontSize.sm, textAlign: 'center' }}>{apiError}</p>
          )}

          <Button type="submit" variant="primary" size="lg" fullWidth disabled={loading} style={{ marginTop: theme.spacing.sm }}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </Button>
        </form>

        <p style={{ textAlign: 'center', marginTop: theme.spacing.xl, color: theme.colors.textMuted, fontSize: theme.fontSize.md }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: theme.colors.accent, fontWeight: theme.fontWeight.bold }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
