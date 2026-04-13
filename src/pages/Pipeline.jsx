import { useState } from 'react';
import { PIPELINE_DEALS, DUE_DILIGENCE_CHECKLIST } from '../data/assets';

const STAGES = ['Screening', 'LOI', 'Due Diligence', 'Disposed'];

const STAGE_COLORS = {
  Screening: '#2d7d36',
  LOI: '#ffba00',
  'Due Diligence': '#3fae48',
  Disposed: '#10b981',
};

export default function Pipeline() {
  const [selectedDeal, setSelectedDeal] = useState(null);
  const [checkedItems, setCheckedItems] = useState({});

  const toggleCheck = (category, item) => {
    const key = `${category}::${item}`;
    setCheckedItems(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const deal = PIPELINE_DEALS.find(d => d.id === selectedDeal);

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1200 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: '#111827', margin: 0 }}>Acquisitions & Dispositions Pipeline</h1>
        <p style={{ fontSize: 13, color: '#2d7d36', marginTop: 4 }}>Track acquisitions & dispositions from screening through close</p>
      </div>

      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 28 }}>
        {STAGES.map(s => {
          const count = PIPELINE_DEALS.filter(d => d.status === s).length;
          const totalMW = PIPELINE_DEALS.filter(d => d.status === s).reduce((a, b) => a + b.mw, 0);
          return (
            <div key={s} style={{ background: '#ffffff', border: '1px solid #d4e6d6', borderRadius: 12, padding: '14px 18px', borderTop: `3px solid ${STAGE_COLORS[s]}` }}>
              <div style={{ fontSize: 10, color: '#2d7d36', fontWeight: 600, letterSpacing: '0.06em', marginBottom: 6 }}>{s.toUpperCase()}</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: '#111827' }}>{count}</div>
              <div style={{ fontSize: 11, color: '#1e6b2a' }}>{totalMW} MW total</div>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selectedDeal ? '1fr 380px' : '1fr', gap: 24 }}>
        {/* Kanban */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, alignItems: 'start' }}>
          {STAGES.map(stage => (
            <div key={stage}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: STAGE_COLORS[stage] }} />
                <span style={{ fontSize: 12, fontWeight: 600, color: '#4b5563' }}>{stage}</span>
                <span style={{ fontSize: 11, color: '#1e6b2a', marginLeft: 2 }}>
                  ({PIPELINE_DEALS.filter(d => d.status === stage).length})
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {PIPELINE_DEALS.filter(d => d.status === stage).map(d => (
                  <div key={d.id}
                    onClick={() => setSelectedDeal(selectedDeal === d.id ? null : d.id)}
                    style={{
                      background: '#ffffff', border: `1px solid ${selectedDeal === d.id ? STAGE_COLORS[stage] : '#d4e6d6'}`,
                      borderRadius: 10, padding: '12px 14px', cursor: 'pointer',
                      transition: 'all 0.15s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = '#f0f4f0'}
                    onMouseLeave={e => e.currentTarget.style.background = '#ffffff'}
                  >
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#1f2937', marginBottom: 4 }}>{d.name}</div>
                    <div style={{ fontSize: 11, color: '#2d7d36', marginBottom: 6 }}>{d.city}, {d.state}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
                      <span style={{ color: '#4b5563' }}>{d.mw} MW</span>
                      <span style={{ color: '#ffba00' }}>{d.askingCapRate}% cap</span>
                    </div>
                    <div style={{ fontSize: 10, color: '#1e6b2a', marginTop: 6, borderTop: '1px solid #d4e6d6', paddingTop: 6 }}>
                      {d.type}
                    </div>
                    <div style={{ fontSize: 10, color: '#9ca3af', marginTop: 4 }}>
                      Analyst: {d.analyst}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Deal Detail Panel */}
        {deal && (
          <div style={{ background: '#ffffff', border: '1px solid #d4e6d6', borderRadius: 12, padding: '20px', position: 'sticky', top: 20, maxHeight: 'calc(100vh - 80px)', overflowY: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#1f2937' }}>{deal.name}</div>
                <div style={{ fontSize: 11, color: '#2d7d36' }}>{deal.city}, {deal.state} · {deal.type}</div>
              </div>
              <button onClick={() => setSelectedDeal(null)} style={{
                background: 'none', border: 'none', color: '#1e6b2a', cursor: 'pointer', fontSize: 18,
              }}>×</button>
            </div>

            {/* Deal metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
              {[
                { l: 'MW', v: deal.mw },
                { l: 'Sq Ft', v: `${(deal.sqft / 1000).toFixed(0)}K` },
                { l: 'Cap Rate', v: `${deal.askingCapRate}%` },
                { l: 'Analyst', v: deal.analyst },
              ].map(({ l, v }) => (
                <div key={l} style={{ background: '#f4f6f4', border: '1px solid #d4e6d6', borderRadius: 8, padding: '10px 12px' }}>
                  <div style={{ fontSize: 10, color: '#1e6b2a', fontWeight: 600 }}>{l}</div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: '#1f2937' }}>{v}</div>
                </div>
              ))}
            </div>

            <div style={{ background: '#f4f6f4', border: '1px solid #d4e6d6', borderRadius: 8, padding: '10px 12px', marginBottom: 16 }}>
              <div style={{ fontSize: 10, color: '#1e6b2a', fontWeight: 600, marginBottom: 4 }}>NOTES</div>
              <div style={{ fontSize: 12, color: '#4b5563', lineHeight: 1.5 }}>{deal.notes}</div>
            </div>

            {/* Status badge */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
              <span style={{
                fontSize: 12, padding: '4px 12px', borderRadius: 99, fontWeight: 600,
                background: `${STAGE_COLORS[deal.status]}22`, color: STAGE_COLORS[deal.status],
              }}>{deal.status}</span>
            </div>

            {/* Due Diligence Checklist */}
            <div style={{ borderTop: '1px solid #d4e6d6', paddingTop: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#1f2937', marginBottom: 14 }}>Due Diligence Checklist</div>
              {DUE_DILIGENCE_CHECKLIST.map(cat => {
                const done = cat.items.filter(item => checkedItems[`${cat.category}::${item}`]).length;
                return (
                  <div key={cat.category} style={{ marginBottom: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#2d7d36', letterSpacing: '0.06em' }}>{cat.category.toUpperCase()}</div>
                      <div style={{ fontSize: 11, color: done === cat.items.length ? '#10b981' : '#1e6b2a' }}>{done}/{cat.items.length}</div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {cat.items.map(item => {
                        const checked = !!checkedItems[`${cat.category}::${item}`];
                        return (
                          <label key={item} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, cursor: 'pointer' }}>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleCheck(cat.category, item)}
                              style={{ accentColor: '#3fae48', marginTop: 2 }}
                            />
                            <span style={{ fontSize: 12, color: checked ? '#1e6b2a' : '#4b5563', textDecoration: checked ? 'line-through' : 'none' }}>
                              {item}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
