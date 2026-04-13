import { useState } from 'react';
import { ASSETS } from '../data/assets';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell,
} from 'recharts';

const fmtDollar = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 }).format(n);

function buildMaturityData() {
  const byYear = {};
  ASSETS.forEach(a => {
    const yr = a.loan.maturityDate.split('-')[0];
    byYear[yr] = (byYear[yr] || 0) + a.loan.outstandingBalance;
  });
  return Object.entries(byYear).sort(([a], [b]) => a - b).map(([year, balance]) => ({ year, balance }));
}

const LOAN_SORT_OPTIONS = [
  { value: 'name', label: 'A → Z' },
  { value: 'balance-desc', label: 'Balance ↓' },
  { value: 'rate-desc', label: 'Rate ↓' },
  { value: 'ltv-desc', label: 'LTV ↓' },
  { value: 'maturity', label: 'Maturity ↑' },
];

export default function CapitalStructure() {
  const [loanSort, setLoanSort] = useState('balance-desc');
  const maturityData = buildMaturityData();

  const totalDebt = ASSETS.reduce((s, a) => s + a.loan.outstandingBalance, 0);
  const avgRate = (ASSETS.reduce((s, a) => s + a.loan.interestRate, 0) / ASSETS.length).toFixed(2);
  const avgLTV = (ASSETS.reduce((s, a) => s + a.loan.ltv, 0) / ASSETS.length).toFixed(1);
  const breaches = ASSETS.flatMap(a => a.loan.covenants).filter(c => c.status === 'Breach').length;
  const watches = ASSETS.flatMap(a => a.loan.covenants).filter(c => c.status === 'Watch').length;
  const covenantColor = breaches > 0 ? '#ef4444' : watches > 0 ? '#ffba00' : '#10b981';
  const covenantLabel = breaches > 0 ? `${breaches} Breach${breaches > 1 ? 'es' : ''}` : watches > 0 ? `${watches} Watch` : 'All Clear';

  const sortedAssets = [...ASSETS].sort((a, b) => {
    if (loanSort === 'name') return a.name.localeCompare(b.name);
    if (loanSort === 'balance-desc') return b.loan.outstandingBalance - a.loan.outstandingBalance;
    if (loanSort === 'rate-desc') return b.loan.interestRate - a.loan.interestRate;
    if (loanSort === 'ltv-desc') return b.loan.ltv - a.loan.ltv;
    if (loanSort === 'maturity') return a.loan.maturityDate.localeCompare(b.loan.maturityDate);
    return 0;
  });

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1200 }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: '#111827', margin: 0 }}>Capital Structure</h1>
        <p style={{ fontSize: 13, color: '#2d7d36', marginTop: 4 }}>Debt overview, lender obligations, and covenant compliance</p>
      </div>

      {/* Summary — single row, 5 cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'TOTAL DEBT',       value: fmtDollar(totalDebt), color: '#3fae48' },
          { label: 'AVG INTEREST RATE',value: `${avgRate}%`,         color: '#ffba00' },
          { label: 'AVG LTV',          value: `${avgLTV}%`,          color: '#ffba00' },
          { label: 'ASSETS WITH DEBT', value: ASSETS.length,         color: '#34d399' },
          { label: 'COVENANT STATUS',  value: covenantLabel,         color: covenantColor },
        ].map(c => (
          <div key={c.label} style={{
            background: '#ffffff', border: '1px solid #d4e6d6', borderRadius: 12,
            padding: '14px 16px', borderTop: `3px solid ${c.color}`,
          }}>
            <div style={{ fontSize: 10, color: '#2d7d36', fontWeight: 600, letterSpacing: '0.06em', marginBottom: 6 }}>{c.label}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: c.label === 'COVENANT STATUS' ? c.color : '#111827' }}>{c.value}</div>
            {c.label === 'COVENANT STATUS' && (
              <div style={{ fontSize: 11, color: '#1e6b2a', marginTop: 4 }}>
                {breaches === 0 && watches === 0 ? 'All covenants passing' : `${watches > 0 ? watches + ' watch' : ''}${breaches > 0 ? (watches > 0 ? ' · ' : '') + breaches + ' breach' : ''}`}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Maturity Schedule */}
      <div style={{ background: '#ffffff', border: '1px solid #d4e6d6', borderRadius: 12, padding: '16px 20px', marginBottom: 22 }}>
        <div style={{ fontWeight: 600, color: '#1f2937', fontSize: 14, marginBottom: 14 }}>Debt Maturity Schedule</div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={maturityData}>
            <CartesianGrid stroke="#d4e6d6" strokeDasharray="3 3" />
            <XAxis dataKey="year" tick={{ fill: '#1e6b2a', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#1e6b2a', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v / 1e6).toFixed(0)}M`} />
            <Tooltip
              contentStyle={{ background: '#ffffff', border: '1px solid #d4e6d6', borderRadius: 8 }}
              formatter={(v) => [fmtDollar(v), 'Maturing Debt']}
            />
            <Bar dataKey="balance" radius={[4, 4, 0, 0]}>
              {maturityData.map((d, i) => (
                <Cell key={i} fill={d.year <= '2027' ? '#ef4444' : d.year <= '2029' ? '#ffba00' : '#3fae48'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <div style={{ display: 'flex', gap: 16, marginTop: 8, fontSize: 11, color: '#2d7d36' }}>
          <span><span style={{ display: 'inline-block', width: 10, height: 10, background: '#ef4444', borderRadius: 2, marginRight: 4 }} />Near-term (≤2027)</span>
          <span><span style={{ display: 'inline-block', width: 10, height: 10, background: '#ffba00', borderRadius: 2, marginRight: 4 }} />Medium-term (2028–2029)</span>
          <span><span style={{ display: 'inline-block', width: 10, height: 10, background: '#3fae48', borderRadius: 2, marginRight: 4 }} />Long-term (2030+)</span>
        </div>
      </div>

      {/* Loan Table */}
      <div style={{ background: '#ffffff', border: '1px solid #d4e6d6', borderRadius: 12, overflow: 'hidden' }}>
        <div style={{ padding: '12px 20px', borderBottom: '1px solid #d4e6d6', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <span style={{ fontWeight: 600, color: '#1f2937', fontSize: 14 }}>Loan Details by Asset</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 11, color: '#2d7d36' }}>Sort:</span>
            {LOAN_SORT_OPTIONS.map(opt => (
              <button key={opt.value} onClick={() => setLoanSort(opt.value)} style={{
                fontSize: 11, padding: '3px 9px', borderRadius: 99, border: 'none', cursor: 'pointer',
                background: loanSort === opt.value ? '#3fae48' : '#d4e6d6',
                color: loanSort === opt.value ? '#fff' : '#2d7d36',
                fontWeight: loanSort === opt.value ? 600 : 400,
                transition: 'all 0.15s',
              }}>{opt.label}</button>
            ))}
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f4f6f4' }}>
                {['Asset', 'Lender', 'Type', 'Outstanding', 'Rate', 'LTV', 'Maturity', 'Mo. Payment', 'Covenant'].map(h => (
                  <th key={h} style={{ padding: '9px 14px', textAlign: 'left', fontSize: 11, color: '#2d7d36', fontWeight: 600, whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sortedAssets.map((a, i) => {
                const l = a.loan;
                const worstCovenant = l.covenants.some(c => c.status === 'Breach') ? 'Breach'
                  : l.covenants.some(c => c.status === 'Watch') ? 'Watch' : 'Pass';
                return (
                  <tr key={a.id} style={{ borderTop: '1px solid #d4e6d6', background: worstCovenant === 'Breach' ? 'rgba(239,68,68,0.04)' : i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}>
                    <td style={{ padding: '8px 14px', fontSize: 12, color: '#1f2937', fontWeight: 500, whiteSpace: 'nowrap' }}>{a.name}</td>
                    <td style={{ padding: '8px 14px', fontSize: 12, color: '#4b5563', whiteSpace: 'nowrap' }}>{l.lender}</td>
                    <td style={{ padding: '8px 14px', fontSize: 12, color: '#4b5563' }}>{l.loanType}</td>
                    <td style={{ padding: '8px 14px', fontSize: 12, color: '#1f2937', whiteSpace: 'nowrap' }}>{fmtDollar(l.outstandingBalance)}</td>
                    <td style={{ padding: '8px 14px', fontSize: 12, color: l.interestRate >= 6.5 ? '#ef4444' : '#4b5563' }}>{l.interestRate}%</td>
                    <td style={{ padding: '8px 14px', fontSize: 12, color: l.ltv >= 70 ? '#ffba00' : '#4b5563' }}>{l.ltv.toFixed(1)}%</td>
                    <td style={{ padding: '8px 14px', fontSize: 12, color: '#4b5563', whiteSpace: 'nowrap' }}>{l.maturityDate.slice(0, 7)}</td>
                    <td style={{ padding: '8px 14px', fontSize: 12, color: '#4b5563', whiteSpace: 'nowrap' }}>{fmtDollar(l.monthlyPayment)}</td>
                    <td style={{ padding: '8px 14px' }}>
                      <span style={{
                        fontSize: 11, padding: '2px 8px', borderRadius: 99, fontWeight: 600,
                        background: worstCovenant === 'Pass' ? 'rgba(16,185,129,0.15)' : worstCovenant === 'Watch' ? 'rgba(245,158,11,0.15)' : 'rgba(239,68,68,0.15)',
                        color: worstCovenant === 'Pass' ? '#10b981' : worstCovenant === 'Watch' ? '#ffba00' : '#ef4444',
                      }}>{worstCovenant}</span>
                    </td>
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
