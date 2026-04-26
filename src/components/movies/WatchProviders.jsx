import React from 'react';
import { theme } from '../../styles/theme';

const LOGO_BASE = 'https://image.tmdb.org/t/p/w45';

const REGIONS = [
  { code: 'EG', label: 'Egypt' },
  { code: 'US', label: 'US' },
  { code: 'GB', label: 'UK' },
];

function ProviderLogo({ provider }) {
  return (
    <div
      title={provider.provider_name}
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px',
        minWidth: '52px',
      }}
    >
      {provider.logo_path ? (
        <img
          src={`${LOGO_BASE}${provider.logo_path}`}
          alt={provider.provider_name}
          style={{ width: '40px', height: '40px', borderRadius: '10px', objectFit: 'cover' }}
        />
      ) : (
        <div style={{
          width: '40px', height: '40px', borderRadius: '10px',
          background: theme.colors.surfaceHigh,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px', color: theme.colors.textMuted }}>
            play_circle
          </span>
        </div>
      )}
      <span style={{
        fontSize: '9px', color: theme.colors.textMuted, textAlign: 'center',
        maxWidth: '52px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
      }}>
        {provider.provider_name}
      </span>
    </div>
  );
}

function ProviderRow({ label, providers }) {
  if (!providers?.length) return null;
  return (
    <div style={{ marginBottom: theme.spacing.sm }}>
      <p style={{
        fontSize: '10px', fontWeight: theme.fontWeight.bold, color: theme.colors.textSubtle,
        textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '10px',
      }}>
        {label}
      </p>
      <div style={{ display: 'flex', gap: theme.spacing.sm, flexWrap: 'wrap' }}>
        {providers.map((p) => (
          <ProviderLogo key={p.provider_id} provider={p} />
        ))}
      </div>
    </div>
  );
}

/**
 * Shows streaming/rent/buy availability for a movie with a region picker.
 * Data comes from TMDB's /watch/providers endpoint via Amr's service.
 */
export default function WatchProviders({ providers, loading, region, onRegionChange }) {
  const hasAny = providers && (
    providers.flatrate?.length || providers.rent?.length || providers.buy?.length
  );

  return (
    <div>
      {/* Header + region selector */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: theme.spacing.md }}>
        <h4 style={{
          fontSize: theme.fontSize.md, fontWeight: theme.fontWeight.bold,
          color: theme.colors.text, textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0,
        }}>
          <span className="material-symbols-outlined" style={{ fontSize: '16px', verticalAlign: 'middle', marginRight: '6px' }}>
            tv
          </span>
          Where to Watch
        </h4>

        {/* Region chips */}
        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          {REGIONS.map((r) => (
            <button
              key={r.code}
              onClick={() => onRegionChange(r.code)}
              style={{
                padding: '3px 8px', border: 'none', borderRadius: theme.borderRadius.sm,
                fontSize: '10px', fontWeight: theme.fontWeight.bold, cursor: 'pointer',
                transition: 'all 0.15s',
                background: region === r.code ? theme.colors.accent : theme.colors.surfaceHigh,
                color: region === r.code ? '#fff' : theme.colors.textMuted,
              }}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: theme.colors.textMuted, fontSize: theme.fontSize.sm }}>
          <span className="material-symbols-outlined" style={{ fontSize: '16px', animation: 'spin 1s linear infinite' }}>
            progress_activity
          </span>
          Checking availability...
        </div>
      ) : !hasAny ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: theme.colors.textMuted, fontSize: theme.fontSize.sm }}>
          <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>block</span>
          Not available for streaming in this region.
        </div>
      ) : (
        <div>
          <ProviderRow label="Stream" providers={providers.flatrate} />
          <ProviderRow label="Rent"   providers={providers.rent} />
          <ProviderRow label="Buy"    providers={providers.buy} />
          {providers.link && (
            <a
              href={providers.link}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontSize: '11px', color: theme.colors.textMuted,
                textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px',
                marginTop: '6px',
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '13px' }}>open_in_new</span>
              View on JustWatch
            </a>
          )}
        </div>
      )}
    </div>
  );
}
