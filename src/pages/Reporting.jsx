import { useState } from 'react';
import { ASSETS, PORTFOLIO_SUMMARY } from '../data/assets';

const fmtDollar = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 }).format(n);

const QUARTERS = ['Q1 2025', 'Q2 2025', 'Q3 2025', 'Q4 2025', 'Q1 2026'];

export default function Reporting() {
  const [selectedQ, setSelectedQ] = useState('Q1 2026');
  const [selectedAssets, setSelectedAssets] = useState(new Set(ASSETS.map(a => a.id)));
  const [preview, setPreview] = useState(false);

  const toggleAsset = (id) => {
    const s = new Set(selectedAssets);
    s.has(id) ? s.delete(id) : s.add(id);
    setSelectedAssets(s);
  };

  const reportAssets = ASSETS.filter(a => selectedAssets.has(a.id));
  const totalRev = reportAssets.reduce((s, a) => s + a.kpis.annualRevenue / 4, 0);
  const avgOcc = reportAssets.reduce((s, a) => s + a.kpis.occupancy, 0) / (reportAssets.length || 1);
  const totalMW = reportAssets.reduce((s, a) => s + a.mw, 0);

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1100 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: '#111827', margin: 0 }}>Reporting</h1>
        <p style={{ fontSize: 13, color: '#2d7d36', marginTop: 4 }}>Generate quarterly and annual property reporting packages</p>
      </div>

      {!preview ? (
        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 24 }}>
          {/* Controls */}
          <div>
            <div style={{ background: '#ffffff', border: '1px solid #d4e6d6', borderRadius: 12, padding: '16px' }}>
              <div style={{ fontWeight: 600, color: '#1f2937', fontSize: 13, marginBottom: 14 }}>Report Settings</div>

              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 11, color: '#2d7d36', fontWeight: 600, marginBottom: 8 }}>PERIOD</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {QUARTERS.map(q => (
                    <button key={q} onClick={() => setSelectedQ(q)} style={{
                      padding: '7px 12px', borderRadius: 7, border: 'none', cursor: 'pointer', textAlign: 'left',
                      background: selectedQ === q ? 'rgba(14,165,233,0.15)' : 'transparent',
                      color: selectedQ === q ? '#1d7a2a' : '#4b5563', fontSize: 13,
                    }}>{q}</button>
                  ))}
                </div>
              </div>

              <div style={{ borderTop: '1px solid #d4e6d6', paddingTop: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div style={{ fontSize: 11, color: '#2d7d36', fontWeight: 600 }}>ASSETS ({selectedAssets.size})</div>
                  <button onClick={() => setSelectedAssets(selectedAssets.size === ASSETS.length ? new Set() : new Set(ASSETS.map(a => a.id)))}
                    style={{ fontSize: 11, color: '#1d7a2a', background: 'none', border: 'none', cursor: 'pointer' }}>
                    {selectedAssets.size === ASSETS.length ? 'Deselect All' : 'Select All'}
                  </button>
                </div>
                <div style={{ maxHeight: 280, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {ASSETS.map(a => (
                    <label key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', padding: '4px 0' }}>
                      <input type="checkbox" checked={selectedAssets.has(a.id)} onChange={() => toggleAsset(a.id)}
                        style={{ accentColor: '#3fae48' }} />
                      <span style={{ fontSize: 12, color: '#4b5563' }}>{a.name}</span>
                      {a.jv && <span style={{ fontSize: 9, color: '#ffd04d' }}>JV</span>}
                    </label>
                  ))}
                </div>
              </div>

              <button onClick={() => setPreview(true)} style={{
                marginTop: 16, width: '100%', background: '#3fae48', color: '#fff',
                border: 'none', borderRadius: 8, padding: '10px', cursor: 'pointer',
                fontSize: 13, fontWeight: 600,
              }}>
                Generate Report →
              </button>
            </div>
          </div>

          {/* Preview */}
          <div style={{ background: '#ffffff', border: '1px solid #d4e6d6', borderRadius: 12, padding: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
            <div style={{ textAlign: 'center', color: '#1e6b2a' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>📋</div>
              <div style={{ fontSize: 14, color: '#2d7d36', marginBottom: 4 }}>Configure your report and click Generate</div>
              <div style={{ fontSize: 12, color: '#9ca3af' }}>{selectedAssets.size} assets selected · {selectedQ}</div>
            </div>
          </div>
        </div>
      ) : (
        /* Report Preview */
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <button onClick={() => setPreview(false)} style={{ background: 'none', border: 'none', color: '#2d7d36', cursor: 'pointer', fontSize: 13 }}>
              ← Back to Settings
            </button>
            <button onClick={() => window.print()} style={{
              background: '#3fae48', color: '#fff', border: 'none', borderRadius: 8,
              padding: '8px 20px', cursor: 'pointer', fontSize: 13, fontWeight: 600,
            }}>
              🖨 Export PDF
            </button>
          </div>

          <div className="report-body" style={{ background: '#ffffff', border: '1px solid #d4e6d6', borderRadius: 12, padding: '32px 36px' }}>
            {/* Report Header */}
            <div style={{ borderBottom: '2px solid #d4e6d6', paddingBottom: 20, marginBottom: 24 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: 11, color: '#2d7d36', letterSpacing: '0.1em', fontWeight: 600, marginBottom: 6 }}>H5 DATA CENTERS</div>
                  <h2 style={{ fontSize: 22, fontWeight: 700, color: '#111827', margin: '0 0 4px' }}>
                    Quarterly Asset Management Report
                  </h2>
                  <div style={{ fontSize: 14, color: '#2d7d36' }}>{selectedQ} · {reportAssets.length} Properties</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 12, color: '#1e6b2a' }}>Prepared:</div>
                  <div style={{ fontSize: 13, color: '#4b5563' }}>April 7, 2026</div>
                  <div style={{ fontSize: 12, color: '#1e6b2a', marginTop: 4 }}>CONFIDENTIAL</div>
                </div>
              </div>
            </div>

            {/* Executive Summary */}
            <div style={{ marginBottom: 28 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#1f2937', marginBottom: 14, letterSpacing: '0.02em' }}>EXECUTIVE SUMMARY</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 16 }}>
                {[
                  { label: 'Portfolio Revenue', value: fmtDollar(totalRev), sub: selectedQ },
                  { label: 'Avg Occupancy', value: `${avgOcc.toFixed(1)}%`, sub: 'Weighted avg' },
                  { label: 'Total Capacity', value: `${totalMW.toFixed(1)} MW`, sub: `${reportAssets.length} assets` },
                ].map(c => (
                  <div key={c.label} style={{ background: '#f4f6f4', border: '1px solid #d4e6d6', borderRadius: 8, padding: '14px 16px' }}>
                    <div style={{ fontSize: 10, color: '#2d7d36', fontWeight: 600, letterSpacing: '0.05em' }}>{c.label}</div>
                    <div style={{ fontSize: 22, fontWeight: 700, color: '#111827', marginTop: 4 }}>{c.value}</div>
                    <div style={{ fontSize: 11, color: '#1e6b2a' }}>{c.sub}</div>
                  </div>
                ))}
              </div>
              <p style={{ color: '#4b5563', fontSize: 13, lineHeight: 1.7, margin: 0 }}>
                The portfolio delivered consistent performance in {selectedQ}, with average occupancy of {avgOcc.toFixed(1)}%
                across {reportAssets.length} assets. Estimated quarterly revenue of {fmtDollar(totalRev)} reflects ongoing
                strength in hyperscale and wholesale demand. Key priorities include lease renewals at
                {reportAssets.filter(a => a.leases.some(l => l.renewalRisk === 'High')).length} properties with
                near-term expirations, and continued energy efficiency improvements targeting PUE below 1.4x.
              </p>
            </div>

            {/* Per-Asset Table */}
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#1f2937', marginBottom: 14, letterSpacing: '0.02em' }}>PROPERTY PERFORMANCE SUMMARY</div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr style={{ background: '#f4f6f4', borderBottom: '1px solid #d4e6d6' }}>
                    {['Property', 'Market', 'MW', 'Occupancy', 'PUE', 'Qtr Revenue (est.)', 'Qtr NOI (est.)', 'Outlook'].map(h => (
                      <th key={h} style={{ padding: '9px 12px', textAlign: 'left', fontSize: 10, color: '#2d7d36', fontWeight: 600, whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {reportAssets.map((a, i) => {
                    const qRev = a.kpis.annualRevenue / 4;
                    const qNoi = qRev * 0.55;
                    return (
                      <tr key={a.id} style={{ borderBottom: '1px solid #d4e6d6', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}>
                        <td style={{ padding: '8px 12px', color: '#1f2937', fontWeight: 500 }}>{a.name}</td>
                        <td style={{ padding: '8px 12px', color: '#4b5563' }}>{a.city}, {a.state}</td>
                        <td style={{ padding: '8px 12px', color: '#4b5563' }}>{a.mw}</td>
                        <td style={{ padding: '8px 12px', color: a.kpis.occupancy >= 80 ? '#10b981' : '#ffba00' }}>{a.kpis.occupancy}%</td>
                        <td style={{ padding: '8px 12px', color: a.kpis.pue < 1.4 ? '#10b981' : '#ffba00' }}>{a.kpis.pue}</td>
                        <td style={{ padding: '8px 12px', color: '#1f2937' }}>{fmtDollar(qRev)}</td>
                        <td style={{ padding: '8px 12px', color: '#10b981' }}>{fmtDollar(qNoi)}</td>
                        <td style={{ padding: '8px 12px' }}>
                          <span style={{
                            fontSize: 10, padding: '2px 6px', borderRadius: 4,
                            background: a.kpis.occupancy >= 80 ? 'rgba(16,185,129,0.15)' : 'rgba(245,158,11,0.15)',
                            color: a.kpis.occupancy >= 80 ? '#10b981' : '#ffba00',
                          }}>{a.kpis.occupancy >= 80 ? 'Stable' : 'Monitor'}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
