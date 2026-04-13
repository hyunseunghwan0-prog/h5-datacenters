import { useState, useEffect } from 'react';
import { geoAlbersUsa, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import { ASSETS, PORTFOLIO_SUMMARY } from '../data/assets';
import { DataBadge, DataLegend } from '../components/shared/DataBadge';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';

const fmt = (n) => new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
const fmtDollar = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 }).format(n);

// MW → dot radius
const MW_MIN = 1.5, MW_MAX = 42, R_MIN = 5, R_MAX = 18;
function mwToRadius(mw) {
  const t = (mw - MW_MIN) / (MW_MAX - MW_MIN);
  return R_MIN + t * (R_MAX - R_MIN);
}

const occColor = (occ) =>
  occ >= 80 ? '#10b981' : occ >= 60 ? '#ffba00' : '#ef4444';

// Manual pixel offsets to separate overlapping clusters
// NoVA: Ashburn, Chantilly, Herndon are ~10–20 SVG px apart naturally — nudge them
const DOT_OFFSETS = {
  'ashburn':   { dx: -18, dy:  8 },
  'chantilly': { dx:  12, dy: -12 },
  'herndon':   { dx:  18, dy:  14 },
};

function PortfolioMap({ navigate }) {
  const W = 960, H = 500;
  const [statePaths, setStatePaths] = useState([]);
  const [projectedAssets, setProjectedAssets] = useState([]);
  const [tooltip, setTooltip] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json')
      .then(r => r.json())
      .then(us => {
        const projection = geoAlbersUsa().scale(1200).translate([W / 2, H / 2]);
        const pathGen = geoPath().projection(projection);
        const states = feature(us, us.objects.states);
        setStatePaths(states.features.map(f => ({ id: f.id, d: pathGen(f) })));

        const projected = ASSETS.map(a => {
          const pt = projection([a.lng, a.lat]);
          const offset = DOT_OFFSETS[a.id] || { dx: 0, dy: 0 };
          return {
            ...a,
            px: pt ? pt[0] + offset.dx : null,
            py: pt ? pt[1] + offset.dy : null,
          };
        }).filter(a => a.px !== null);

        setProjectedAssets(projected);
        setLoading(false);
      })
      .catch(() => {
        const project = (lat, lng) => [((lng + 125) / 57) * W, ((50 - lat) / 25) * H];
        setProjectedAssets(ASSETS.map(a => {
          const [px, py] = project(a.lat, a.lng);
          const offset = DOT_OFFSETS[a.id] || { dx: 0, dy: 0 };
          return { ...a, px: px + offset.dx, py: py + offset.dy };
        }));
        setLoading(false);
      });
  }, []);

  return (
    <div style={{ background: '#112213', borderRadius: 12, border: '1px solid #1d3b20', overflow: 'hidden' }}>
      <div style={{ padding: '12px 18px', borderBottom: '1px solid #1d3b20', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 600, color: '#e2e8f0', fontSize: 14 }}>Portfolio Map</span>
          <DataBadge type="real" />
          <span style={{ fontSize: 11, color: '#7ec483' }}>Locations & MW capacity · dot color = estimated occupancy</span>
        </div>
        <div style={{ display: 'flex', gap: 14, fontSize: 11, color: '#7ec483', flexWrap: 'wrap', alignItems: 'center' }}>
          {[['#10b981', '≥80%'], ['#ffba00', '60–80%'], ['#ef4444', '<60%']].map(([c, l]) => (
            <span key={l} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: c, display: 'inline-block' }} />{l}
            </span>
          ))}
          <span style={{ color: '#9ca3af' }}>|</span>
          {[[R_MIN, `${MW_MIN} MW`], [11, '20 MW'], [R_MAX, `${MW_MAX} MW`]].map(([r, label]) => (
            <span key={label} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <svg width={R_MAX * 2 + 2} height={R_MAX * 2 + 2}>
                <circle cx={R_MAX + 1} cy={R_MAX + 1} r={r} fill="#3fae48" opacity={0.5} />
              </svg>
              <span>{label}</span>
            </span>
          ))}
        </div>
      </div>

      <div style={{ position: 'relative' }}>
        {loading && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7ec483', fontSize: 13, background: '#0d1a0f' }}>
            Loading map…
          </div>
        )}
        <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ display: 'block', background: '#0d1a0f' }}>
          {statePaths.map(s => (
            <path key={s.id} d={s.d} fill="#112213" stroke="#1d3b20" strokeWidth={1} />
          ))}

          {[...projectedAssets].sort((a, b) => b.mw - a.mw).map(a => {
            const r = mwToRadius(a.mw);
            const color = occColor(a.kpis.occupancy);
            return (
              <g key={a.id} style={{ cursor: 'pointer' }}
                onClick={() => navigate('asset', a.id)}
                onMouseEnter={() => setTooltip({ a, x: a.px, y: a.py })}
                onMouseLeave={() => setTooltip(null)}
              >
                <circle cx={a.px} cy={a.py} r={r + 4} fill={color} opacity={0.1} />
                <circle cx={a.px} cy={a.py} r={r} fill={color} opacity={0.85} />
                <circle cx={a.px} cy={a.py} r={r} fill="none" stroke={color} strokeWidth={1.5} opacity={0.9} />
                {/* MW label inside every dot */}
                <text
                  x={a.px} y={a.py + 0.5}
                  textAnchor="middle" dominantBaseline="middle"
                  fontSize={r >= 12 ? 9 : r >= 8 ? 7 : 6}
                  fontWeight="700" fill="#fff" opacity={0.9}
                  style={{ pointerEvents: 'none' }}
                >
                  {a.mw}
                </text>
              </g>
            );
          })}

          {tooltip && (() => {
            const { a, x, y } = tooltip;
            const r = mwToRadius(a.mw);
            const color = occColor(a.kpis.occupancy);
            const TW = 170, TH = 72, PAD = 8;
            const tx = Math.min(Math.max(x - TW / 2, 4), W - TW - 4);
            const ty = y - r - TH - 10 < 4 ? y + r + 8 : y - r - TH - 10;
            return (
              <g style={{ pointerEvents: 'none' }}>
                <rect x={tx} y={ty} width={TW} height={TH} rx={6} fill="#112213" stroke={color} strokeWidth={1.5} opacity={0.97} />
                <text x={tx + PAD} y={ty + 16} fontSize={12} fontWeight={700} fill="#f1f5f9">{a.name}</text>
                <text x={tx + PAD} y={ty + 30} fontSize={10} fill="#7ec483">{a.city}, {a.state}</text>
                <text x={tx + PAD} y={ty + 46} fontSize={10} fill="#6dcc74">{a.mw} MW · {a.sqft ? fmt(a.sqft) + ' sqft' : a.type}</text>
                <text x={tx + PAD} y={ty + 60} fontSize={10} fill={color}>Occupancy ~{a.kpis.occupancy}% · {a.type}</text>
              </g>
            );
          })()}
        </svg>
      </div>
    </div>
  );
}

function StatCard({ label, value, sub, color = '#3fae48', dataType = 'real' }) {
  return (
    <div style={{
      background: '#ffffff', border: '1px solid #d4e6d6', borderRadius: 12,
      padding: '16px 20px', borderTop: `3px solid ${color}`, position: 'relative',
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 6 }}>
        <div style={{ fontSize: 11, color: '#2d7d36', fontWeight: 600, letterSpacing: '0.06em' }}>{label}</div>
        <DataBadge type={dataType} />
      </div>
      <div style={{ fontSize: 26, fontWeight: 700, color: '#111827', lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: '#1e6b2a', marginTop: 5 }}>{sub}</div>}
    </div>
  );
}

function NewsTicker() {
  const [headlines, setHeadlines] = useState([]);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const cacheKey = `h5_ticker_${new Date().toISOString().split('T')[0]}`;
    const cached = localStorage.getItem(cacheKey);
    if (cached) { setHeadlines(JSON.parse(cached)); return; }
    Promise.all([
      'https://www.datacenterknowledge.com/rss.xml',
      'https://www.datacenterdynamics.com/rss/',
    ].map(url =>
      fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(url)}&count=5`)
        .then(r => r.json()).catch(() => ({ items: [] }))
    )).then(results => {
      const all = results.flatMap(r => r.items || [])
        .sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate))
        .slice(0, 10)
        .map(i => ({ title: i.title, link: i.link, date: i.pubDate?.split('T')[0] }));
      setHeadlines(all);
      localStorage.setItem(cacheKey, JSON.stringify(all));
    });
  }, []);

  useEffect(() => {
    if (!headlines.length) return;
    const t = setInterval(() => setIdx(i => (i + 1) % headlines.length), 5000);
    return () => clearInterval(t);
  }, [headlines]);

  const h = headlines[idx];
  return (
    <div style={{ background: '#ffffff', border: '1px solid #d4e6d6', borderRadius: 10, padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
      <DataBadge type="live" />
      {h ? (
        <a href={h.link} target="_blank" rel="noreferrer" style={{ color: '#1f2937', fontSize: 13, textDecoration: 'none', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
          {h.title}
        </a>
      ) : (
        <span style={{ color: '#1e6b2a', fontSize: 13 }}>Loading industry news…</span>
      )}
      {h && <span style={{ fontSize: 11, color: '#9ca3af', whiteSpace: 'nowrap' }}>{h.date}</span>}
      <span style={{ color: '#9ca3af', fontSize: 11 }}>{headlines.length ? `${idx + 1}/${headlines.length}` : ''}</span>
    </div>
  );
}

const TABLE_COLS = [
  { label: 'Asset',      key: 'name',      dataType: 'real', tip: 'Name from public H5 website' },
  { label: 'Market',     key: 'market',    dataType: 'real', tip: 'City/state from public data' },
  { label: 'Type',       key: 'type',      dataType: 'real', tip: 'Facility type from public data' },
  { label: 'MW',         key: 'mw',        dataType: 'real', tip: 'MW capacity from press releases & H5 website' },
  { label: 'Sq Ft',      key: 'sqft',      dataType: 'real', tip: 'Square footage from public announcements' },
  { label: 'Occupancy',  key: 'occupancy', dataType: 'est',  tip: 'Estimated from CBRE/JLL market vacancy benchmarks. Not verified H5 data.' },
  { label: 'PUE',        key: 'pue',       dataType: 'est',  tip: 'Estimated from H5 published benchmarks + market comps.' },
  { label: 'Rev/kW',     key: null,        dataType: 'mock', tip: 'PLACEHOLDER — not disclosed.' },
  { label: 'Annual Rev', key: null,        dataType: 'mock', tip: 'PLACEHOLDER — not disclosed.' },
];

const SORT_OPTIONS = [
  { value: 'alpha', label: 'A → Z' },
  { value: 'mw-desc', label: 'MW ↓' },
  { value: 'mw-asc', label: 'MW ↑' },
  { value: 'occ-desc', label: 'Occ ↓' },
];

function sortAssets(assets, sortBy) {
  return [...assets].sort((a, b) => {
    if (sortBy === 'alpha') return a.name.localeCompare(b.name);
    if (sortBy === 'mw-desc') return b.mw - a.mw;
    if (sortBy === 'mw-asc') return a.mw - b.mw;
    if (sortBy === 'occ-desc') return b.kpis.occupancy - a.kpis.occupancy;
    return 0;
  });
}

const barData = [...ASSETS]
  .sort((a, b) => b.mw - a.mw)
  .slice(0, 14)
  .map(a => ({ name: a.name, mw: a.mw }));

export default function Dashboard({ navigate }) {
  const p = PORTFOLIO_SUMMARY;
  const [sortBy, setSortBy] = useState('mw-desc');
  const sortedAssets = sortAssets(ASSETS, sortBy);

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1400 }}>
      {/* Header */}
      <div style={{ marginBottom: 12 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: '#111827', margin: 0 }}>Portfolio Overview</h1>
        <p style={{ fontSize: 13, color: '#2d7d36', marginTop: 4 }}>H5 Data Centers — {ASSETS.length} assets across 25+ markets</p>
      </div>

      <div style={{ marginBottom: 16 }}><DataLegend /></div>
      <div style={{ marginBottom: 22 }}><NewsTicker /></div>

      {/* KPI Row — 5 cards, no Avg Occupancy (placeholder) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 14, marginBottom: 26 }}>
        <StatCard label="TOTAL ASSETS"   value={p.totalAssets}                    sub={`Across 25+ markets`}         color="#3fae48" dataType="real" />
        <StatCard label="TOTAL CAPACITY" value={`${p.totalMW} MW`}                sub="Operational"                  color="#2d8435" dataType="real" />
        <StatCard label="TOTAL SQ FT"    value={fmt(p.totalSqft)}                 sub="Under management"             color="#ffba00" dataType="real" />
        <StatCard label="AVG PUE"        value={p.avgPUE}                         sub="Industry avg: 1.58"           color="#ffba00" dataType="est" />
        <StatCard label="EST. REVENUE"   value={fmtDollar(p.totalAnnualRevenue)}  sub="Portfolio placeholder"        color="#34d399" dataType="mock" />
      </div>

      {/* Map */}
      <div style={{ marginBottom: 26 }}>
        <PortfolioMap navigate={navigate} />
      </div>

      {/* Bar Chart */}
      <div style={{ background: '#ffffff', border: '1px solid #d4e6d6', borderRadius: 12, padding: '14px 16px', marginBottom: 26 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
          <span style={{ fontWeight: 600, color: '#1f2937', fontSize: 14 }}>MW Capacity by Market (Top 14)</span>
          <DataBadge type="real" />
        </div>
        <ResponsiveContainer width="100%" height={230}>
          <BarChart data={barData} layout="vertical" margin={{ left: 8, right: 20, top: 0, bottom: 0 }}>
            <XAxis type="number" tick={{ fill: '#1e6b2a', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis
              type="category" dataKey="name"
              tick={{ fill: '#4b5563', fontSize: 11 }}
              axisLine={false} tickLine={false}
              width={110}
            />
            <Tooltip
              contentStyle={{ background: '#ffffff', border: '1px solid #d4e6d6', borderRadius: 8 }}
              labelStyle={{ color: '#1f2937' }}
              formatter={(v) => [`${v} MW`, 'Capacity (public data)']}
            />
            <Bar dataKey="mw" radius={[0, 4, 4, 0]}>
              {barData.map((_, i) => (
                <Cell key={i} fill={`hsl(${200 + i * 8}, 80%, 60%)`} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Asset Table */}
      <div style={{ background: '#ffffff', border: '1px solid #d4e6d6', borderRadius: 12, overflow: 'hidden' }}>
        {/* Table Header + Sort Controls */}
        <div style={{ padding: '12px 20px', borderBottom: '1px solid #d4e6d6', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontWeight: 600, color: '#1f2937', fontSize: 14 }}>All Assets</span>
            <span style={{ fontSize: 11, color: '#1e6b2a' }}>({ASSETS.length})</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 11, color: '#2d7d36' }}>Sort:</span>
            {SORT_OPTIONS.map(opt => (
              <button key={opt.value} onClick={() => setSortBy(opt.value)} style={{
                fontSize: 11, padding: '3px 10px', borderRadius: 99, border: 'none', cursor: 'pointer',
                background: sortBy === opt.value ? '#3fae48' : '#d4e6d6',
                color: sortBy === opt.value ? '#fff' : '#2d7d36',
                fontWeight: sortBy === opt.value ? 600 : 400,
                transition: 'all 0.15s',
              }}>{opt.label}</button>
            ))}
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f4f6f4' }}>
                {TABLE_COLS.map(col => (
                  <th key={col.label} title={col.tip} style={{ padding: '9px 14px', textAlign: 'left', whiteSpace: 'nowrap', cursor: 'help' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <span style={{ fontSize: 11, color: '#2d7d36', fontWeight: 600, letterSpacing: '0.04em' }}>{col.label}</span>
                      <DataBadge type={col.dataType} />
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sortedAssets.map((a, i) => (
                <tr key={a.id}
                  onClick={() => navigate('asset', a.id)}
                  style={{ cursor: 'pointer', borderTop: '1px solid #d4e6d6', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.015)', transition: 'background 0.1s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(14,165,233,0.07)'}
                  onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.015)'}
                >
                  <td style={{ padding: '8px 14px', fontSize: 13, color: '#1f2937', fontWeight: 500, whiteSpace: 'nowrap' }}>
                    {a.name}
                    {a.jv && <span style={{ fontSize: 9, background: '#3d2e00', color: '#ffd04d', padding: '1px 5px', borderRadius: 4, marginLeft: 6 }}>JV</span>}
                  </td>
                  <td style={{ padding: '8px 14px', fontSize: 12, color: '#4b5563', whiteSpace: 'nowrap' }}>{a.city}, {a.state}</td>
                  <td style={{ padding: '8px 14px', whiteSpace: 'nowrap' }}>
                    <span style={{
                      fontSize: 11, padding: '2px 8px', borderRadius: 99,
                      background: a.type === 'Wholesale' ? 'rgba(14,165,233,0.15)' : a.type === 'Carrier Hotel' ? 'rgba(52,211,153,0.15)' : 'rgba(167,139,250,0.15)',
                      color: a.type === 'Wholesale' ? '#1d7a2a' : a.type === 'Carrier Hotel' ? '#34d399' : '#ffba00',
                    }}>{a.type}</span>
                  </td>
                  <td style={{ padding: '8px 14px', fontSize: 13, color: '#1f2937', fontWeight: 600 }}>{a.mw} MW</td>
                  <td style={{ padding: '8px 14px', fontSize: 12, color: '#4b5563' }}>{fmt(a.sqft)}</td>
                  {/* Occupancy — estimated */}
                  <td style={{ padding: '8px 14px', whiteSpace: 'nowrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{ width: 48, height: 4, background: '#d4e6d6', borderRadius: 99, overflow: 'hidden' }}>
                        <div style={{ width: `${a.kpis.occupancy}%`, height: '100%', background: occColor(a.kpis.occupancy), borderRadius: 99 }} />
                      </div>
                      <span style={{ fontSize: 12, color: occColor(a.kpis.occupancy) }}>{a.kpis.occupancy}%</span>
                    </div>
                  </td>
                  {/* PUE — estimated */}
                  <td style={{ padding: '8px 14px', fontSize: 12, color: '#ffba00', fontStyle: 'italic' }}>~{a.kpis.pue}</td>
                  {/* Rev/kW and Annual Rev — not disclosed */}
                  <td style={{ padding: '8px 14px', fontSize: 12, color: '#2d3748' }}>—</td>
                  <td style={{ padding: '8px 14px', fontSize: 12, color: '#2d3748' }}>—</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
