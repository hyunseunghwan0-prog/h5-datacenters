import { useState } from 'react';
import { ASSETS } from '../../data/assets';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Portfolio', icon: '⬡' },
  { id: 'reporting', label: 'Reporting', icon: '📊' },
  { id: 'capital', label: 'Capital Structure', icon: '🏦' },
  { id: 'pipeline', label: 'Acq / Disp Pipeline', icon: '🔄' },
];

const TYPE_COLORS = {
  'Wholesale': '#3fae48',
  'Colocation': '#ffba00',
  'Carrier Hotel': '#34d399',
};

export default function Sidebar({ current, navigate }) {
  const [search, setSearch] = useState('');
  const [collapsed, setCollapsed] = useState(false);

  const filtered = ASSETS.filter(a =>
    a.name.toLowerCase().includes(search.toLowerCase()) ||
    a.city.toLowerCase().includes(search.toLowerCase()) ||
    a.state.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <aside style={{
      width: collapsed ? 56 : 240,
      minWidth: collapsed ? 56 : 240,
      background: '#112213',
      borderRight: '1px solid #22451f',
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      position: 'sticky',
      top: 0,
      transition: 'width 0.2s',
      overflow: 'hidden',
    }}>
      {/* Logo */}
      <div style={{ padding: '14px 12px', borderBottom: '1px solid #22451f', display: 'flex', alignItems: 'center', gap: 8, minHeight: 60 }}>
        {collapsed ? (
          /* Collapsed: just the building icon from color logo */
          <img
            src={`${import.meta.env.BASE_URL}h5_logo_white.png`}
            alt="H5"
            style={{ width: 28, height: 28, objectFit: 'contain', objectPosition: 'left center', flexShrink: 0 }}
          />
        ) : (
          /* Expanded: full color logo + sub-label */
          <div style={{ flex: 1, minWidth: 0 }}>
            <img
              src={`${import.meta.env.BASE_URL}h5_logo_white.png`}
              alt="H5 Data Centers"
              style={{ height: 28, maxWidth: 160, objectFit: 'contain', objectPosition: 'left center', display: 'block' }}
            />
            <div style={{ fontSize: 9, color: '#7ec483', letterSpacing: '0.08em', marginTop: 3, fontWeight: 600 }}>
              PORTFOLIO INTELLIGENCE
            </div>
          </div>
        )}
        <button onClick={() => setCollapsed(!collapsed)} style={{
          marginLeft: 'auto', background: 'none', border: 'none', color: '#7ec483',
          cursor: 'pointer', fontSize: 16, padding: 0, flexShrink: 0,
        }}>{collapsed ? '›' : '‹'}</button>
      </div>

      {/* Main Nav */}
      <div style={{ padding: '8px 6px' }}>
        {NAV_ITEMS.map(item => (
          <button key={item.id} onClick={() => navigate(item.id)} style={{
            display: 'flex', alignItems: 'center', gap: 8, width: '100%',
            padding: '8px 8px', borderRadius: 8, border: 'none', cursor: 'pointer',
            marginBottom: 2,
            background: current.view === item.id ? 'rgba(63,174,72,0.2)' : 'transparent',
            color: current.view === item.id ? '#6dcc74' : '#b3d9b6',
            fontSize: 13, fontWeight: current.view === item.id ? 600 : 400,
            textAlign: 'left',
            transition: 'all 0.15s',
          }}>
            <span style={{ fontSize: 16, width: 20, textAlign: 'center', flexShrink: 0 }}>{item.icon}</span>
            {!collapsed && item.label}
          </button>
        ))}
      </div>

      {/* Divider */}
      <div style={{ borderTop: '1px solid #22451f', margin: '4px 0' }} />

      {/* Assets List */}
      {!collapsed && (
        <>
          <div style={{ padding: '8px 10px 4px' }}>
            <input
              type="text"
              placeholder="Search assets..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: '100%', background: '#0d1a0f', border: '1px solid #22451f',
                borderRadius: 6, padding: '6px 10px', color: '#e2e8f0', fontSize: 12,
                outline: 'none',
              }}
            />
          </div>
          <div style={{ fontSize: 10, color: '#5faa67', padding: '4px 12px 6px', letterSpacing: '0.08em', fontWeight: 600 }}>
            ASSETS ({filtered.length})
          </div>
        </>
      )}

      <div style={{ overflowY: 'auto', flex: 1, padding: '0 6px' }}>
        {filtered.map(asset => (
          <button key={asset.id} onClick={() => navigate('asset', asset.id)} style={{
            display: 'flex', alignItems: 'center', gap: 8, width: '100%',
            padding: '6px 8px', borderRadius: 7, border: 'none', cursor: 'pointer',
            marginBottom: 1,
            background: (current.view === 'asset' && current.assetId === asset.id)
              ? 'rgba(63,174,72,0.2)' : 'transparent',
            color: (current.view === 'asset' && current.assetId === asset.id)
              ? '#6dcc74' : '#b3d9b6',
            fontSize: 12, textAlign: 'left',
            transition: 'all 0.15s',
          }}>
            <div style={{
              width: 7, height: 7, borderRadius: '50%', flexShrink: 0,
              background: asset.kpis.occupancy >= 80 ? '#10b981'
                : asset.kpis.occupancy >= 60 ? '#ffba00' : '#ef4444',
            }} />
            {!collapsed && (
              <div style={{ overflow: 'hidden' }}>
                <div style={{ fontSize: 12, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {asset.name}
                  {asset.jv && <span style={{ fontSize: 9, color: '#ffd04d', marginLeft: 4 }}>JV</span>}
                </div>
                <div style={{ fontSize: 10, color: '#5faa67' }}>{asset.city}, {asset.state}</div>
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Footer */}
      {!collapsed && (
        <div style={{ borderTop: '1px solid #22451f', padding: '10px 12px' }}>
          <div style={{ fontSize: 10, color: '#4a8a52' }}>Data as of Apr 7, 2026</div>
        </div>
      )}
    </aside>
  );
}
