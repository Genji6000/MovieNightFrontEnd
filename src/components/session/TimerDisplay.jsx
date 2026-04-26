import { useState, useEffect, useRef } from 'react';
import { theme } from '../../styles/theme';

/**
 * TimerDisplay — circular SVG ring countdown matching the Stitch voting-room-live design.
 * Shows MM:SS in the centre of a progress ring that depletes as time runs out.
 *
 * Props:
 *   endsAt    {string|Date}  — ISO timestamp when the timer expires
 *   totalSecs {number}       — total duration in seconds (used to compute ring fill %)
 *   onExpired {function}     — called once when countdown reaches 0
 */
export default function TimerDisplay({ endsAt, totalSecs = 300, onExpired }) {
  const [secondsLeft, setSecondsLeft] = useState(0);
  const calledExpired = useRef(false);

  useEffect(() => {
    if (!endsAt) return;
    calledExpired.current = false;

    function tick() {
      const remaining = Math.max(0, Math.floor((new Date(endsAt) - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0 && !calledExpired.current) {
        calledExpired.current = true;
        onExpired?.();
      }
    }

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endsAt, onExpired]);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const label   = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  // Ring geometry — matches the Stitch design exactly
  const r             = 88;
  const cx            = 96;
  const cy            = 96;
  const circumference = 2 * Math.PI * r; // ≈ 552.92

  const pct    = totalSecs > 0 ? secondsLeft / totalSecs : 0;
  const offset = circumference * (1 - pct);

  const isWarning = secondsLeft <= 30 && secondsLeft > 10;
  const isDanger  = secondsLeft <= 10;
  const ringColor = isDanger ? theme.colors.danger : isWarning ? theme.colors.warning : theme.colors.accent;

  return (
    <div style={{
      background:   theme.colors.surfaceLow,
      borderRadius: theme.borderRadius.xl,
      padding:      theme.spacing.xl,
      display:      'flex',
      flexDirection:'column',
      alignItems:   'center',
      justifyContent:'center',
      border:       '1px solid #333333',
      position:     'relative',
      overflow:     'hidden',
    }}>
      {/* Subtle red glow behind ring */}
      <div style={{
        position:     'absolute',
        inset:        0,
        background:   'radial-gradient(ellipse at center, rgba(229,9,20,0.05) 0%, transparent 70%)',
        pointerEvents:'none',
      }} />

      {/* SVG Ring */}
      <div style={{ position: 'relative', width: 192, height: 192, marginBottom: theme.spacing.md }}>
        <svg
          width="192" height="192"
          style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }}
        >
          {/* Track */}
          <circle cx={cx} cy={cy} r={r} fill="transparent" stroke="#333333" strokeWidth="8" />
          {/* Fill */}
          <circle
            cx={cx} cy={cy} r={r}
            fill="transparent"
            stroke={ringColor}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.3s' }}
          />
        </svg>

        {/* Centre text */}
        <div style={{
          position:       'absolute', inset: 0,
          display:        'flex', flexDirection: 'column',
          alignItems:     'center', justifyContent: 'center',
        }}>
          <span style={{
            fontSize:           '2.8rem',
            fontWeight:         theme.fontWeight.black,
            color:              isDanger ? theme.colors.danger : '#fff',
            letterSpacing:      '-0.02em',
            fontVariantNumeric: 'tabular-nums',
            lineHeight:         1,
            animation:          isDanger ? 'pulse-red 0.8s ease-in-out infinite' : 'none',
          }}>
            {label}
          </span>
          <span style={{
            fontSize:      theme.fontSize.xs,
            textTransform: 'uppercase',
            letterSpacing: '0.15em',
            color:         'rgba(255,255,255,0.4)',
            marginTop:     '4px',
          }}>
            Time Left
          </span>
        </div>
      </div>

      <h2 style={{
        fontSize:   '1.5rem',
        fontWeight: theme.fontWeight.bold,
        color:      '#fff',
        marginBottom: theme.spacing.sm,
      }}>
        Cast Your Vote
      </h2>
      <p style={{
        fontSize:  theme.fontSize.md,
        color:     'rgba(255,255,255,0.6)',
        textAlign: 'center',
        maxWidth:  '360px',
      }}>
        Pick the film you want to experience tonight. The decision is final once the timer hits zero.
      </p>
    </div>
  );
}
