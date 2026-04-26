/**
 * Design tokens extracted from the Stitch design files.
 * All colors, spacing, and typography must come from here — no magic numbers in components.
 */
export const theme = {
  colors: {
    // Backgrounds
    background: '#0f0f0f',          // Main page background
    surface: '#131313',             // Surface/card base
    surfaceLow: '#1c1b1b',          // surface-container-low
    surfaceMid: '#201f1f',          // surface-container
    surfaceHigh: '#2a2a2a',         // surface-container-high (cards, modals)
    surfaceHighest: '#353534',      // surface-container-highest

    // Accent
    accent: '#E50914',              // Primary red (buttons, active states)
    accentDark: '#C30812',          // Darker red for hover
    accentGlow: 'rgba(229,9,20,0.2)',

    // Text
    text: '#e5e2e1',                // Primary text (on-surface)
    textMuted: '#b7b5b4',           // Secondary text (on-secondary-container)
    textSubtle: '#af8782',          // Tertiary text (outline)
    textDisabled: '#5e3f3b',        // Disabled / placeholder (outline-variant)

    // Semantic
    success: '#22c55e',
    warning: '#f59e0b',
    danger: '#ef4444',

    // Border
    border: '#3f3f46',              // zinc-700 equivalent
    borderSubtle: '#27272a',        // zinc-800 equivalent
  },

  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
    xxl: '48px',
    sidebar: '256px',   // w-64
  },

  borderRadius: {
    sm: '4px',
    md: '8px',
    lg: '12px',
    xl: '16px',
    full: '9999px',
  },

  fontSize: {
    xs: '10px',
    sm: '12px',
    md: '14px',
    base: '16px',
    lg: '18px',
    xl: '24px',
    xxl: '32px',
    hero: '48px',
  },

  fontWeight: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    black: 900,
  },

  font: "'Be Vietnam Pro', -apple-system, BlinkMacSystemFont, sans-serif",

  shadow: {
    card: '0 4px 24px rgba(0,0,0,0.4)',
    accent: '0 4px 16px rgba(229,9,20,0.25)',
  },
};
