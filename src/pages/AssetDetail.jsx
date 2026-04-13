import { useState } from 'react';
import { ASSETS } from '../data/assets';
import { DataBadge, DataLegend } from '../components/shared/DataBadge';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, Cell,
} from 'recharts';
import { useNewsFeed } from '../hooks/useNewsFeed';

const fmt = (n) => new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
const fmtDollar = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 }).format(n);
const fmtFull = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

function KPICard({ label, value, sub, color = '#3fae48', good, dataType = 'mock' }) {
  return (
    <div style={{ background: '#ffffff', border: '1px solid #d4e6d6', borderRadius: 12, padding: '16px 18px', borderTop: `3px solid ${color}` }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
        <div style={{ fontSize: 10, color: '#2d7d36', fontWeight: 600, letterSpacing: '0.06em' }}>{label}</div>
        <DataBadge type={dataType} />
      </div>
      <div style={{ fontSize: 22, fontWeight: 700, color: good === false ? '#ef4444' : good === true ? '#10b981' : '#111827' }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: '#1e6b2a', marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

// ─── OVERVIEW TAB ───────────────────────────────────────────────────────────
function OverviewTab({ asset }) {
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14, marginBottom: 24 }}>
        <KPICard label="MW CAPACITY" value={`${asset.mw} MW`} sub="Operational" color="#3fae48" dataType="real" />
        <KPICard label="OCCUPANCY" value={`${asset.kpis.occupancy}%`}
          sub={`Market vacancy: ${asset.submarket.marketVacancy}% (CBRE/JLL)`}
          color="#10b981" dataType="est" />
        <KPICard label="PUE" value={`~${asset.kpis.pue}`}
          sub={asset.kpis.pue < 1.4 ? 'Benchmark: excellent' : asset.kpis.pue < 1.5 ? 'Benchmark: good' : 'Benchmark: below avg'}
          color="#ffba00" dataType="est" />
        <KPICard label="UPTIME" value="99.95%" sub="Industry SLA standard" color="#ffba00" dataType="est" />
        <KPICard label="ENERGY COST" value={`$${asset.kpis.energyCostPerKwh}/kWh`}
          sub={asset.id === 'phoenix' || asset.id === 'denver' ? 'H5 published figure' : 'State commercial rate'}
          color="#34d399" dataType="est" />
        <KPICard label="SQUARE FEET" value={fmt(asset.sqft)} sub="Gross area" color="#2d8435" dataType="real" />
      </div>

      <div style={{ background: '#ffffff', border: '1px solid #d4e6d6', borderRadius: 12, padding: '16px 20px' }}>
        <div style={{ fontWeight: 600, color: '#1f2937', fontSize: 14, marginBottom: 16 }}>12-Month Occupancy Trend</div>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={asset.monthlyOccupancy}>
            <CartesianGrid stroke="#d4e6d6" strokeDasharray="3 3" />
            <XAxis dataKey="month" tick={{ fill: '#1e6b2a', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis domain={[40, 100]} tick={{ fill: '#1e6b2a', fontSize: 11 }} axisLine={false} tickLine={false} unit="%" />
            <Tooltip
              contentStyle={{ background: '#ffffff', border: '1px solid #d4e6d6', borderRadius: 8 }}
              formatter={(v) => [`${v.toFixed(1)}%`, 'Occupancy']}
            />
            <Line type="monotone" dataKey="occupancy" stroke="#3fae48" strokeWidth={2} dot={{ fill: '#3fae48', r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ─── FINANCIALS TAB ─────────────────────────────────────────────────────────
function FinancialsTab({ asset }) {
  const data = asset.monthlyFinancials;
  const totalRev = data.reduce((s, m) => s + m.revenue, 0);
  const totalOpex = data.reduce((s, m) => s + m.opex, 0);
  const totalNOI = data.reduce((s, m) => s + m.noi, 0);
  const noiMargin = ((totalNOI / totalRev) * 100).toFixed(1);
  const prevYearRev = totalRev * (1 - (Math.random() * 0.15 + 0.02));
  const yoyGrowth = (((totalRev - prevYearRev) / prevYearRev) * 100).toFixed(1);

  return (
    <div>
      {/* Mock data warning banner */}
      <div style={{
        background: 'rgba(100,116,139,0.1)', border: '1px solid rgba(100,116,139,0.25)',
        borderRadius: 10, padding: '10px 16px', marginBottom: 20,
        display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, color: '#2d7d36',
      }}>
        <DataBadge type="mock" />
        <span>All financial figures on this tab are <strong style={{ color: '#4b5563' }}>randomly generated placeholders</strong>. Replace with actual P&L data from your accounting system (AppFolio, Yardi, etc.).</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14, marginBottom: 24 }}>
        <KPICard label="TTM REVENUE" value={fmtDollar(totalRev)} sub="Trailing 12 months" color="#3fae48" dataType="mock" />
        <KPICard label="TTM NOI" value={fmtDollar(totalNOI)} sub="Net operating income" color="#10b981" dataType="mock" />
        <KPICard label="NOI MARGIN" value={`${noiMargin}%`} color="#ffba00" dataType="mock" />
        <KPICard label="REVENUE/kW" value={`$${asset.kpis.revenuePerKw}/kW`} sub="Per month" color="#ffba00" dataType="mock" />
        <KPICard label="YOY REVENUE" value={`+${yoyGrowth}%`} color="#34d399" dataType="mock" />
        <KPICard label="TTM OPEX" value={fmtDollar(totalOpex)} sub="Operating expenses" color="#2d8435" dataType="mock" />
      </div>

      <div style={{ background: '#ffffff', border: '1px solid #d4e6d6', borderRadius: 12, padding: '16px 20px', marginBottom: 20 }}>
        <div style={{ fontWeight: 600, color: '#1f2937', fontSize: 14, marginBottom: 16 }}>Monthly Revenue vs NOI</div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data}>
            <CartesianGrid stroke="#d4e6d6" strokeDasharray="3 3" />
            <XAxis dataKey="month" tick={{ fill: '#1e6b2a', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#1e6b2a', fontSize: 11 }} axisLine={false} tickLine={false}
              tickFormatter={v => `$${(v / 1000).toFixed(0)}K`} />
            <Tooltip
              contentStyle={{ background: '#ffffff', border: '1px solid #d4e6d6', borderRadius: 8 }}
              formatter={(v, n) => [fmtFull(v), n === 'revenue' ? 'Revenue' : 'NOI']}
            />
            <Bar dataKey="revenue" fill="#3fae48" opacity={0.7} radius={[3, 3, 0, 0]} name="revenue" />
            <Bar dataKey="noi" fill="#10b981" radius={[3, 3, 0, 0]} name="noi" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Monthly P&L Table */}
      <div style={{ background: '#ffffff', border: '1px solid #d4e6d6', borderRadius: 12, overflow: 'hidden' }}>
        <div style={{ padding: '12px 18px', borderBottom: '1px solid #d4e6d6', fontWeight: 600, color: '#1f2937', fontSize: 13 }}>Monthly P&L</div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f4f6f4' }}>
                {['Month', 'Revenue', 'OpEx', 'NOI', 'Margin'].map(h => (
                  <th key={h} style={{ padding: '9px 14px', textAlign: 'left', fontSize: 11, color: '#2d7d36', fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((m, i) => {
                const margin = ((m.noi / m.revenue) * 100).toFixed(1);
                return (
                  <tr key={m.month} style={{ borderTop: '1px solid #d4e6d6', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}>
                    <td style={{ padding: '8px 14px', fontSize: 12, color: '#4b5563', fontWeight: 500 }}>{m.month}</td>
                    <td style={{ padding: '8px 14px', fontSize: 12, color: '#1f2937' }}>{fmtFull(m.revenue)}</td>
                    <td style={{ padding: '8px 14px', fontSize: 12, color: '#4b5563' }}>{fmtFull(m.opex)}</td>
                    <td style={{ padding: '8px 14px', fontSize: 12, color: '#10b981', fontWeight: 600 }}>{fmtFull(m.noi)}</td>
                    <td style={{ padding: '8px 14px', fontSize: 12, color: parseFloat(margin) >= 50 ? '#10b981' : '#ffba00' }}>{margin}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── LEASING TAB ─────────────────────────────────────────────────────────────
function LeasingTab({ asset }) {
  const leases = asset.leases;
  const totalMWLeased = leases.reduce((s, l) => s + l.mwLeased, 0).toFixed(1);
  const annualRevFromLeases = leases.reduce((s, l) => s + l.annualRevenue, 0);

  return (
    <div>
      <div style={{
        background: 'rgba(100,116,139,0.1)', border: '1px solid rgba(100,116,139,0.25)',
        borderRadius: 10, padding: '10px 16px', marginBottom: 20,
        display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, color: '#2d7d36',
      }}>
        <DataBadge type="mock" />
        <span>All tenant names, lease terms, and pricing are <strong style={{ color: '#4b5563' }}>randomly generated</strong>. Replace with actual lease abstracts from your property management system.</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14, marginBottom: 24 }}>
        <KPICard label="ACTIVE LEASES" value={leases.length} color="#3fae48" dataType="mock" />
        <KPICard label="MW LEASED" value={`${totalMWLeased} MW`} sub={`of ${asset.mw} MW total`} color="#ffba00" dataType="mock" />
        <KPICard label="LEASE REVENUE" value={fmtDollar(annualRevFromLeases)} sub="Annual (est.)" color="#10b981" dataType="mock" />
        <KPICard label="HIGH RISK LEASES" value={leases.filter(l => l.renewalRisk === 'High').length}
          sub="Expiring <12 months" good={leases.filter(l => l.renewalRisk === 'High').length === 0} color="#ef4444" dataType="mock" />
      </div>

      <div style={{ background: '#ffffff', border: '1px solid #d4e6d6', borderRadius: 12, overflow: 'hidden', marginBottom: 20 }}>
        <div style={{ padding: '12px 18px', borderBottom: '1px solid #d4e6d6', fontWeight: 600, color: '#1f2937', fontSize: 13 }}>Active Leases</div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f4f6f4' }}>
                {['Tenant', 'Type', 'MW', '$/kW/mo', 'Start', 'Expiry', 'Mo. Remaining', 'Risk'].map(h => (
                  <th key={h} style={{ padding: '9px 14px', textAlign: 'left', fontSize: 11, color: '#2d7d36', fontWeight: 600, whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {leases.map((l, i) => (
                <tr key={l.id} style={{
                  borderTop: '1px solid #d4e6d6',
                  background: l.renewalRisk === 'High' ? 'rgba(239,68,68,0.04)' : i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)',
                }}>
                  <td style={{ padding: '8px 14px', fontSize: 12, color: '#1f2937', fontWeight: 500, whiteSpace: 'nowrap' }}>{l.tenant}</td>
                  <td style={{ padding: '8px 14px', fontSize: 12, color: '#4b5563', whiteSpace: 'nowrap' }}>{l.type}</td>
                  <td style={{ padding: '8px 14px', fontSize: 12, color: '#1f2937' }}>{l.mwLeased}</td>
                  <td style={{ padding: '8px 14px', fontSize: 12, color: '#4b5563' }}>${l.pricePerKw}</td>
                  <td style={{ padding: '8px 14px', fontSize: 12, color: '#4b5563', whiteSpace: 'nowrap' }}>{l.startDate}</td>
                  <td style={{ padding: '8px 14px', fontSize: 12, color: '#4b5563', whiteSpace: 'nowrap' }}>{l.endDate}</td>
                  <td style={{ padding: '8px 14px', fontSize: 12, color: '#1f2937' }}>{l.monthsRemaining}</td>
                  <td style={{ padding: '8px 14px' }}>
                    <span style={{
                      fontSize: 11, padding: '2px 8px', borderRadius: 99, fontWeight: 600,
                      background: l.renewalRisk === 'High' ? 'rgba(239,68,68,0.2)' : l.renewalRisk === 'Medium' ? 'rgba(245,158,11,0.2)' : 'rgba(16,185,129,0.2)',
                      color: l.renewalRisk === 'High' ? '#ef4444' : l.renewalRisk === 'Medium' ? '#ffba00' : '#10b981',
                    }}>{l.renewalRisk}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Lease Expiry Timeline */}
      <div style={{ background: '#ffffff', border: '1px solid #d4e6d6', borderRadius: 12, padding: '16px 20px' }}>
        <div style={{ fontWeight: 600, color: '#1f2937', fontSize: 13, marginBottom: 16 }}>Lease Expiry — Next 24 Months</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {leases
            .filter(l => l.monthsRemaining <= 24 && l.monthsRemaining >= 0)
            .sort((a, b) => a.monthsRemaining - b.monthsRemaining)
            .map(l => (
              <div key={l.id} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 130, fontSize: 11, color: '#4b5563', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{l.tenant}</div>
                <div style={{ flex: 1, background: '#d4e6d6', borderRadius: 99, height: 8, overflow: 'hidden' }}>
                  <div style={{
                    width: `${(l.monthsRemaining / 24) * 100}%`, height: '100%', borderRadius: 99,
                    background: l.renewalRisk === 'High' ? '#ef4444' : l.renewalRisk === 'Medium' ? '#ffba00' : '#10b981',
                  }} />
                </div>
                <div style={{ fontSize: 11, color: '#2d7d36', width: 80, textAlign: 'right' }}>{l.monthsRemaining} months</div>
                <div style={{ fontSize: 11, color: '#2d7d36', whiteSpace: 'nowrap' }}>{l.endDate}</div>
              </div>
            ))}
          {leases.filter(l => l.monthsRemaining <= 24).length === 0 && (
            <p style={{ color: '#1e6b2a', fontSize: 13 }}>No leases expiring in the next 24 months.</p>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── SUBMARKET TAB ───────────────────────────────────────────────────────────
function SubmarketTab({ asset }) {
  const sm = asset.submarket;
  const comps = asset.comps;

  return (
    <div>
      <div style={{
        background: 'rgba(245,158,11,0.07)', border: '1px solid rgba(245,158,11,0.2)',
        borderRadius: 10, padding: '10px 16px', marginBottom: 20,
        display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, color: '#2d7d36',
      }}>
        <DataBadge type="est" />
        <span>Market stats and competitor data are <strong style={{ color: '#4b5563' }}>estimated from industry benchmarks</strong> (CBRE, JLL, DataCenter Dynamics). Competitor names are illustrative only.</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14, marginBottom: 24 }}>
        <KPICard label="MARKET VACANCY" value={`${sm.marketVacancy}%`} color="#3fae48" dataType="est" />
        <KPICard label="AVG ASKING PRICE" value={`$${sm.avgAskingPricePerKw}/kW`} sub="Market rate est." color="#ffba00" dataType="est" />
        <KPICard label="YTD ABSORPTION" value={`${sm.ytdAbsorptionMW} MW`} sub="Net absorption est." color="#10b981" dataType="est" />
        <KPICard label="TOTAL INVENTORY" value={`${sm.totalInventoryMW} MW`} sub={`${asset.city} market`} color="#ffba00" dataType="est" />
        <KPICard label="MARKET PREMIUM" value={`$${Math.abs(asset.kpis.revenuePerKw - sm.avgAskingPricePerKw).toFixed(0)}/kW`}
          sub="Spread vs market (est.)" color="#34d399" dataType="mock" />
      </div>

      <div style={{ background: '#ffffff', border: '1px solid #d4e6d6', borderRadius: 12, padding: '16px 20px', marginBottom: 20 }}>
        <div style={{ fontWeight: 600, color: '#1f2937', fontSize: 13, marginBottom: 8 }}>Market Commentary</div>
        <p style={{ color: '#4b5563', fontSize: 13, lineHeight: 1.6, margin: 0 }}>
          {asset.city}, {asset.state}: {sm.trend}. Current vacancy of {sm.marketVacancy}% reflects
          {sm.marketVacancy < 3 ? ' extreme supply constraints with waitlists reported across major operators.' :
           sm.marketVacancy < 6 ? ' healthy demand dynamics with limited new supply in the near term.' :
           ' moderate availability, with some new supply entering the pipeline over the next 12–18 months.'}
          {' '}H5's in-place rents are currently {asset.kpis.revenuePerKw > sm.avgAskingPricePerKw ? 'above' : 'below'} market,
          with an asking-price spread of ${Math.abs(asset.kpis.revenuePerKw - sm.avgAskingPricePerKw).toFixed(0)}/kW/month.
        </p>
      </div>

      <div style={{ background: '#ffffff', border: '1px solid #d4e6d6', borderRadius: 12, overflow: 'hidden' }}>
        <div style={{ padding: '12px 18px', borderBottom: '1px solid #d4e6d6', fontWeight: 600, color: '#1f2937', fontSize: 13 }}>
          Competitive Set — {asset.city}
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f4f6f4' }}>
              {['Operator', 'Type', 'Occupancy', 'Asking $/kW', 'Total MW', 'Distance'].map(h => (
                <th key={h} style={{ padding: '9px 14px', textAlign: 'left', fontSize: 11, color: '#2d7d36', fontWeight: 600, whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* H5 row */}
            <tr style={{ borderTop: '1px solid #d4e6d6', background: 'rgba(14,165,233,0.07)' }}>
              <td style={{ padding: '8px 14px', fontSize: 12, color: '#1d7a2a', fontWeight: 700 }}>H5 {asset.name} ★</td>
              <td style={{ padding: '8px 14px', fontSize: 12, color: '#4b5563' }}>{asset.type}</td>
              <td style={{ padding: '8px 14px', fontSize: 12, color: '#10b981' }}>{asset.kpis.occupancy}%</td>
              <td style={{ padding: '8px 14px', fontSize: 12, color: '#1d7a2a', fontWeight: 600 }}>${asset.kpis.revenuePerKw}</td>
              <td style={{ padding: '8px 14px', fontSize: 12, color: '#1f2937' }}>{asset.mw}</td>
              <td style={{ padding: '8px 14px', fontSize: 12, color: '#1e6b2a' }}>—</td>
            </tr>
            {comps.map((c, i) => (
              <tr key={i} style={{ borderTop: '1px solid #d4e6d6', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}>
                <td style={{ padding: '8px 14px', fontSize: 12, color: '#4b5563' }}>{c.name}</td>
                <td style={{ padding: '8px 14px', fontSize: 12, color: '#2d7d36' }}>{c.type}</td>
                <td style={{ padding: '8px 14px', fontSize: 12, color: '#4b5563' }}>{c.occupancy.toFixed(1)}%</td>
                <td style={{ padding: '8px 14px', fontSize: 12, color: '#4b5563' }}>${c.askingPricePerKw.toFixed(0)}</td>
                <td style={{ padding: '8px 14px', fontSize: 12, color: '#4b5563' }}>{c.totalMW.toFixed(0)}</td>
                <td style={{ padding: '8px 14px', fontSize: 12, color: '#2d7d36' }}>{c.distanceMiles.toFixed(1)} mi</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── NEWS TAB ────────────────────────────────────────────────────────────────
function NewsTab({ asset }) {
  const { articles, loading, error, lastUpdated } = useNewsFeed(asset);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200, color: '#2d7d36' }}>
      <div>Loading news for {asset.city}…</div>
    </div>
  );

  if (error) return (
    <div style={{ background: '#ffffff', border: '1px solid #d4e6d6', borderRadius: 12, padding: 24, color: '#ef4444' }}>
      {error}
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ fontSize: 12, color: '#1e6b2a' }}>
          {articles.length} articles • Last updated {lastUpdated}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <span style={{ fontSize: 11, padding: '2px 8px', background: 'rgba(14,165,233,0.15)', color: '#1d7a2a', borderRadius: 99 }}>
            {articles.filter(a => a.isLocal).length} local
          </span>
          <span style={{ fontSize: 11, padding: '2px 8px', background: 'rgba(99,102,241,0.15)', color: '#ffd04d', borderRadius: 99 }}>
            {articles.filter(a => !a.isLocal).length} industry
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {articles.map((a, i) => (
          <a key={i} href={a.link} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
            <div style={{
              background: '#ffffff', border: `1px solid ${a.isLocal ? '#d4e6d6' : '#d4e6d6'}`,
              borderLeft: `3px solid ${a.isLocal ? '#3fae48' : '#9ca3af'}`,
              borderRadius: 10, padding: '14px 16px',
              transition: 'background 0.15s',
            }}
              onMouseEnter={e => e.currentTarget.style.background = '#f0f4f0'}
              onMouseLeave={e => e.currentTarget.style.background = '#ffffff'}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 6 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#1f2937', lineHeight: 1.4 }}>{a.title}</div>
                {a.isLocal && (
                  <span style={{ fontSize: 10, padding: '2px 6px', background: 'rgba(14,165,233,0.2)', color: '#1d7a2a', borderRadius: 4, whiteSpace: 'nowrap', flexShrink: 0 }}>
                    LOCAL
                  </span>
                )}
              </div>
              {a.description && (
                <p style={{ fontSize: 12, color: '#2d7d36', margin: '0 0 8px', lineHeight: 1.5 }}>{a.description}…</p>
              )}
              <div style={{ display: 'flex', gap: 12, fontSize: 11, color: '#9ca3af' }}>
                <span>{a.source}</span>
                <span>•</span>
                <span>{a.date}</span>
              </div>
            </div>
          </a>
        ))}
        {articles.length === 0 && (
          <div style={{ color: '#1e6b2a', fontSize: 13, padding: 24, textAlign: 'center' }}>
            No articles found for {asset.city}, {asset.state}.
          </div>
        )}
      </div>
    </div>
  );
}

// ─── MAIN ASSET DETAIL ───────────────────────────────────────────────────────
const TABS = ['Overview', 'Financials', 'Leasing', 'Submarket', 'News'];

export default function AssetDetail({ assetId, navigate }) {
  const [tab, setTab] = useState('Overview');
  const asset = ASSETS.find(a => a.id === assetId);

  if (!asset) return (
    <div style={{ padding: 32, color: '#2d7d36' }}>Asset not found.</div>
  );

  const typeColors = { 'Wholesale': '#3fae48', 'Colocation': '#ffba00', 'Carrier Hotel': '#34d399' };
  const color = typeColors[asset.type] || '#2d7d36';

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1200 }}>
      {/* Back */}
      <button onClick={() => navigate('dashboard')} style={{
        background: 'none', border: 'none', color: '#2d7d36', cursor: 'pointer',
        fontSize: 12, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 4,
      }}>
        ← Portfolio Overview
      </button>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
        <div style={{
          width: 48, height: 48, background: `${color}22`, border: `1px solid ${color}44`,
          borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 20, flexShrink: 0,
        }}>🏢</div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: '#111827', margin: 0 }}>{asset.name}</h1>
            <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 99, background: `${color}22`, color, fontWeight: 600 }}>
              {asset.type}
            </span>
            {asset.jv && (
              <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 99, background: 'rgba(99,102,241,0.2)', color: '#ffd04d', fontWeight: 600 }}>
                {asset.jv}
              </span>
            )}
          </div>
          <div style={{ fontSize: 13, color: '#2d7d36', marginTop: 4 }}>
            {asset.city}, {asset.state} · {asset.mw} MW · {(asset.sqft / 1000).toFixed(0)}K sq ft
          </div>
        </div>
        <div style={{
          background: asset.kpis.occupancy >= 80 ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
          border: `1px solid ${asset.kpis.occupancy >= 80 ? '#10b981' : '#ffba00'}44`,
          borderRadius: 8, padding: '8px 14px', textAlign: 'center',
        }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: asset.kpis.occupancy >= 80 ? '#10b981' : '#ffba00' }}>
            {asset.kpis.occupancy}%
          </div>
          <div style={{ fontSize: 11, color: '#2d7d36' }}>Occupancy</div>
        </div>
      </div>

      {/* Data Legend */}
      <div style={{ marginBottom: 20 }}>
        <DataLegend />
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 24, borderBottom: '1px solid #d4e6d6', paddingBottom: 1 }}>
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            padding: '8px 16px', fontSize: 13, fontWeight: 500,
            color: tab === t ? '#1d7a2a' : '#2d7d36',
            borderBottom: tab === t ? '2px solid #3fae48' : '2px solid transparent',
            transition: 'all 0.15s', marginBottom: -1,
            display: 'flex', alignItems: 'center', gap: 6,
          }}>
            {t}
            {t === 'News' && <DataBadge type="live" />}
            {t === 'Financials' && <DataBadge type="mock" />}
            {t === 'Leasing' && <DataBadge type="mock" />}
            {t === 'Submarket' && <DataBadge type="est" />}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'Overview'   && <OverviewTab asset={asset} />}
      {tab === 'Financials' && <FinancialsTab asset={asset} />}
      {tab === 'Leasing'    && <LeasingTab asset={asset} />}
      {tab === 'Submarket'  && <SubmarketTab asset={asset} />}
      {tab === 'News'       && <NewsTab asset={asset} />}
    </div>
  );
}
