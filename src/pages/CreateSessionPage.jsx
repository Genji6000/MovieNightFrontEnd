import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import { createSession } from '../services/api';
import { useToast } from '../context/ToastContext';
import { theme } from '../styles/theme';

const TIMER_OPTIONS = [
  { label: '1 minute',  value: 60  },
  { label: '2 minutes', value: 120 },
  { label: '5 minutes', value: 300 },
  { label: '10 minutes', value: 600 },
  { label: '15 minutes', value: 900 },
];

export default function CreateSessionPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [title,      setTitle]      = useState('');
  const [timer,      setTimer]      = useState(300);
  const [voteChange, setVoteChange] = useState(true);
  const [maxMovies,  setMaxMovies]  = useState(5);
  const [loading,    setLoading]    = useState(false);
  const [errors,     setErrors]     = useState({});

  function validate() {
    const e = {};
    if (!title.trim() || title.length < 3) e.title = 'Title must be at least 3 characters';
    if (maxMovies < 2 || maxMovies > 20)   e.maxMovies = 'Must be between 2 and 20';
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      const res = await createSession(title.trim(), {
        timerDuration:   Number(timer),
        allowVoteChange: voteChange,
        maxMovies:       Number(maxMovies),
      });
      showToast('Session created!', 'success');
      navigate(`/sessions/${res.data.session.sessionId}`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create session', 'error');
    } finally {
      setLoading(false);
    }
  }

  const inputStyle = {
    width:       '100%',
    background:  '#1c1b1b',
    border:      '1px solid #333333',
    borderRadius: theme.borderRadius.md,
    padding:     '12px 16px',
    color:       '#fff',
    fontSize:    theme.fontSize.md,
    fontFamily:  theme.font,
    outline:     'none',
    boxSizing:   'border-box',
    transition:  'border-color 0.2s',
  };

  const labelStyle = {
    display:       'block',
    fontSize:      '12px',
    fontWeight:    theme.fontWeight.bold,
    color:         '#b7b5b4',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    marginBottom:  '8px',
  };

  return (
    <AppLayout title="Create Session">
      {/* Toggle CSS injected inline */}
      <style>{`
        .toggle-input:checked + .toggle-track { background: #e50914; }
        .toggle-input:checked + .toggle-track .toggle-thumb { transform: translateX(20px); }
      `}</style>

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'center' }}>
        <div style={{
          width:        '100%',
          maxWidth:     '500px',
          background:   '#131313',
          border:       `1px solid ${theme.colors.border}`,
          borderRadius: '12px',
          padding:      '32px',
          boxShadow:    '0 25px 50px rgba(0,0,0,0.6)',
          position:     'relative',
          overflow:     'hidden',
        }}>
          {/* Red accent line at top */}
          <div style={{
            position:   'absolute',
            top:        0, left: 0, right: 0,
            height:     '1px',
            background: 'linear-gradient(to right, transparent, rgba(229,9,20,0.5), transparent)',
          }} />

          <div style={{ marginBottom: '32px' }}>
            <h2 style={{
              fontSize:   '32px',
              fontWeight: theme.fontWeight.bold,
              color:      '#fff',
              letterSpacing: '-0.01em',
              marginBottom: '8px',
            }}>
              Create New Session
            </h2>
            <p style={{ fontSize: '12px', color: '#b7b5b4' }}>
              Configure your cinematic experience and invite friends.
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

            {/* Session Title */}
            <div>
              <label style={labelStyle}>Session Title</label>
              <input
                style={{
                  ...inputStyle,
                  borderColor: errors.title ? theme.colors.danger : '#333333',
                }}
                placeholder="Friday Night Frights"
                value={title}
                onChange={(e) => { setTitle(e.target.value); setErrors((p) => ({ ...p, title: '' })); }}
                onFocus={(e) => { e.target.style.borderColor = errors.title ? theme.colors.danger : theme.colors.accent; e.target.style.boxShadow = `0 0 0 1px ${errors.title ? theme.colors.danger : theme.colors.accent}`; }}
                onBlur={(e) => { e.target.style.borderColor = errors.title ? theme.colors.danger : '#333333'; e.target.style.boxShadow = 'none'; }}
              />
              {errors.title && <p style={{ color: theme.colors.danger, fontSize: '12px', marginTop: '4px' }}>{errors.title}</p>}
            </div>

            {/* Voting Timer */}
            <div>
              <label style={labelStyle}>Voting Timer</label>
              <div style={{ position: 'relative' }}>
                <select
                  value={timer}
                  onChange={(e) => setTimer(Number(e.target.value))}
                  style={{ ...inputStyle, appearance: 'none', cursor: 'pointer', paddingRight: '40px' }}
                  onFocus={(e) => { e.target.style.borderColor = theme.colors.accent; e.target.style.boxShadow = `0 0 0 1px ${theme.colors.accent}`; }}
                  onBlur={(e) => { e.target.style.borderColor = '#333333'; e.target.style.boxShadow = 'none'; }}
                >
                  {TIMER_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value} style={{ background: '#1c1b1b' }}>{o.label}</option>
                  ))}
                </select>
                <span className="material-symbols-outlined" style={{
                  position:     'absolute', right: '12px', top: '50%',
                  transform:    'translateY(-50%)',
                  pointerEvents:'none',
                  color:        'rgba(255,255,255,0.4)',
                  fontSize:     '20px',
                }}>
                  expand_more
                </span>
              </div>
            </div>

            {/* Allow Vote Changes toggle */}
            <div style={{
              display:      'flex',
              alignItems:   'center',
              justifyContent:'space-between',
              background:   '#1c1b1b',
              padding:      '16px',
              borderRadius: theme.borderRadius.md,
              border:       '1px solid #333333',
            }}>
              <div>
                <p style={{ ...labelStyle, marginBottom: '2px' }}>Allow Vote Changes</p>
                <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)' }}>
                  Users can switch their choice before timer ends
                </p>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', flexShrink: 0 }}>
                <input
                  type="checkbox"
                  checked={voteChange}
                  onChange={(e) => setVoteChange(e.target.checked)}
                  className="toggle-input"
                  style={{ display: 'none' }}
                />
                <div className="toggle-track" style={{
                  width:      '44px',
                  height:     '24px',
                  background: voteChange ? '#e50914' : '#333333',
                  borderRadius:'9999px',
                  position:   'relative',
                  transition: 'background 0.2s',
                }}>
                  <div className="toggle-thumb" style={{
                    position:   'absolute',
                    top:        '4px',
                    left:       '4px',
                    width:      '16px',
                    height:     '16px',
                    background: '#fff',
                    borderRadius:'50%',
                    transition: 'transform 0.2s',
                    transform:  voteChange ? 'translateX(20px)' : 'translateX(0)',
                    boxShadow:  '0 1px 3px rgba(0,0,0,0.4)',
                  }} />
                </div>
              </label>
            </div>

            {/* Max Movies */}
            <div>
              <label style={labelStyle}>Max Movies in Shortlist</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <input
                  type="number"
                  min="2" max="20"
                  value={maxMovies}
                  onChange={(e) => { setMaxMovies(e.target.value); setErrors((p) => ({ ...p, maxMovies: '' })); }}
                  style={{
                    ...inputStyle,
                    flex: 1,
                    borderColor: errors.maxMovies ? theme.colors.danger : '#333333',
                  }}
                  onFocus={(e) => { e.target.style.borderColor = errors.maxMovies ? theme.colors.danger : theme.colors.accent; e.target.style.boxShadow = `0 0 0 1px ${errors.maxMovies ? theme.colors.danger : theme.colors.accent}`; }}
                  onBlur={(e) => { e.target.style.borderColor = errors.maxMovies ? theme.colors.danger : '#333333'; e.target.style.boxShadow = 'none'; }}
                />
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'rgba(255,255,255,0.2)', flexShrink: 0 }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>info</span>
                  <span style={{ fontSize: '12px' }}>2 – 20 range</span>
                </div>
              </div>
              {errors.maxMovies && <p style={{ color: theme.colors.danger, fontSize: '12px', marginTop: '4px' }}>{errors.maxMovies}</p>}
            </div>

            {/* Submit */}
            <div style={{ paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <button
                type="submit"
                disabled={loading}
                style={{
                  width:         '100%',
                  background:    loading ? theme.colors.accentDark : theme.colors.accent,
                  color:         '#fff',
                  border:        'none',
                  padding:       '16px',
                  borderRadius:  theme.borderRadius.md,
                  fontWeight:    theme.fontWeight.bold,
                  fontSize:      '14px',
                  letterSpacing: '0.15em',
                  textTransform: 'uppercase',
                  cursor:        loading ? 'not-allowed' : 'pointer',
                  opacity:       loading ? 0.7 : 1,
                  boxShadow:     '0 4px 16px rgba(229,9,20,0.2)',
                  transition:    'background 0.15s, transform 0.1s',
                }}
                onMouseEnter={(e) => { if (!loading) e.currentTarget.style.background = '#ff1a26'; }}
                onMouseLeave={(e) => { if (!loading) e.currentTarget.style.background = theme.colors.accent; }}
                onMouseDown={(e) => { if (!loading) e.currentTarget.style.transform = 'scale(0.98)'; }}
                onMouseUp={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
              >
                {loading ? 'Creating…' : 'Create Session'}
              </button>

              <button
                type="button"
                onClick={() => navigate('/sessions')}
                style={{
                  background:    'none',
                  border:        'none',
                  color:         'rgba(255,255,255,0.5)',
                  fontSize:      '12px',
                  fontWeight:    theme.fontWeight.bold,
                  letterSpacing: '0.15em',
                  textTransform: 'uppercase',
                  cursor:        'pointer',
                  textAlign:     'center',
                  transition:    'color 0.2s',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.color = '#fff'; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = 'rgba(255,255,255,0.5)'; }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
