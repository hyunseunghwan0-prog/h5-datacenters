/**
 * DataBadge — visual indicator for data source reliability.
 *
 * REAL:  Sourced from public H5 press releases, their website, and industry databases.
 * EST:   Estimated from industry benchmarks (e.g., Phoenix PUE <1.35 per H5's own published data).
 * MOCK:  Randomly generated placeholder — replace with real data when available.
 * LIVE:  Fetched live from external RSS feed.
 */

const STYLES = {
  real: {
    bg: 'rgba(16,185,129,0.12)',
    border: 'rgba(16,185,129,0.3)',
    color: '#10b981',
    icon: '✓',
    label: 'PUBLIC DATA',
  },
  est: {
    bg: 'rgba(245,158,11,0.12)',
    border: 'rgba(245,158,11,0.3)',
    color: '#ffba00',
    icon: '~',
    label: 'ESTIMATED',
  },
  mock: {
    bg: 'rgba(100,116,139,0.12)',
    border: 'rgba(100,116,139,0.3)',
    color: '#2d7d36',
    icon: '⊘',
    label: 'PLACEHOLDER',
  },
  live: {
    bg: 'rgba(14,165,233,0.12)',
    border: 'rgba(14,165,233,0.3)',
    color: '#1d7a2a',
    icon: '●',
    label: 'LIVE',
  },
};

export function DataBadge({ type = 'mock', inline = false }) {
  const s = STYLES[type] || STYLES.mock;
  if (inline) {
    return (
      <span title={BADGE_TOOLTIPS[type]} style={{
        display: 'inline-flex', alignItems: 'center', gap: 3,
        fontSize: 9, fontWeight: 700, letterSpacing: '0.06em',
        background: s.bg, border: `1px solid ${s.border}`, color: s.color,
        padding: '1px 5px', borderRadius: 4, verticalAlign: 'middle', marginLeft: 4,
        cursor: 'help',
      }}>
        <span style={{ fontSize: 8 }}>{s.icon}</span>{s.label}
      </span>
    );
  }
  return (
    <span title={BADGE_TOOLTIPS[type]} style={{
      display: 'inline-flex', alignItems: 'center', gap: 3,
      fontSize: 9, fontWeight: 700, letterSpacing: '0.06em',
      background: s.bg, border: `1px solid ${s.border}`, color: s.color,
      padding: '2px 6px', borderRadius: 4,
      cursor: 'help',
    }}>
      <span style={{ fontSize: 8 }}>{s.icon}</span>{s.label}
    </span>
  );
}

const BADGE_TOOLTIPS = {
  real: 'Sourced from public H5 press releases, official website, and industry databases.',
  est: 'Estimated from published industry benchmarks. Directionally accurate but not verified.',
  mock: 'Placeholder — randomly generated for demonstration. Replace with actual data.',
  live: 'Fetched live from industry RSS feeds. Updates every 24 hours.',
};

/**
 * DataLegend — shows in page headers to explain the color system.
 */
export function DataLegend() {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap',
      background: '#ffffff', border: '1px solid #d4e6d6', borderRadius: 8,
      padding: '8px 14px', fontSize: 11,
    }}>
      <span style={{ color: '#1e6b2a', fontWeight: 600, marginRight: 4 }}>DATA SOURCE:</span>
      {Object.entries(STYLES).map(([key, s]) => (
        <span key={key} title={BADGE_TOOLTIPS[key]} style={{
          display: 'inline-flex', alignItems: 'center', gap: 4,
          color: s.color, cursor: 'help',
        }}>
          <span style={{
            fontSize: 9, fontWeight: 700, background: s.bg,
            border: `1px solid ${s.border}`, padding: '1px 5px', borderRadius: 3,
          }}>
            {s.icon} {s.label}
          </span>
        </span>
      ))}
    </div>
  );
}

/**
 * MockOverlay — subtle diagonal watermark for cards showing mock data.
 * Use as a wrapper around a card.
 */
export function MockCard({ children, type = 'mock' }) {
  const s = STYLES[type];
  return (
    <div style={{ position: 'relative' }}>
      {children}
      <div style={{
        position: 'absolute', top: 6, right: 8,
        fontSize: 9, fontWeight: 700, letterSpacing: '0.06em',
        color: s.color, opacity: 0.7,
      }}>
        {s.icon} {s.label}
      </div>
    </div>
  );
}
