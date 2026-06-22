import React, { useState, useEffect } from 'react';
import { leadsAPI } from '../api';

const SEED = [
  { status: 'new',       value: 45000,  source: 'Contact Form' },
  { status: 'contacted', value: 120000, source: 'Referral' },
  { status: 'converted', value: 85000,  source: 'LinkedIn' },
  { status: 'contacted', value: 60000,  source: 'Contact Form' },
  { status: 'lost',      value: 30000,  source: 'Google Ads' },
  { status: 'new',       value: 200000, source: 'Contact Form' },
];

const BAR_COLORS = {
  new:       '#3B82F6',
  contacted: '#F59E0B',
  converted: '#10B981',
  lost:      '#EF4444',
};

const SOURCE_COLORS = ['#6366F1','#8B5CF6','#EC4899','#14B8A6','#F97316'];

export default function AnalyticsPage() {
  const [leads, setLeads] = useState(SEED);

  useEffect(() => {
    leadsAPI.getAll().then(d => { if (d?.length) setLeads(d); }).catch(() => {});
  }, []);

  const total     = leads.length;
  const converted = leads.filter(l => l.status === 'converted').length;
  const totalVal  = leads.reduce((s, l) => s + (Number(l.value) || 0), 0);
  const convVal   = leads.filter(l => l.status === 'converted').reduce((s, l) => s + (Number(l.value) || 0), 0);
  const winRate   = total ? Math.round(converted / total * 100) : 0;
  const avgDeal   = total ? Math.round(totalVal / total) : 0;

  const byStatus = ['new','contacted','converted','lost'].map(s => ({
    label: s.charAt(0).toUpperCase() + s.slice(1),
    count: leads.filter(l => l.status === s).length,
    pct:   total ? Math.round(leads.filter(l => l.status === s).length / total * 100) : 0,
    color: BAR_COLORS[s],
  }));

  const sourceCounts = leads.reduce((acc, l) => { acc[l.source] = (acc[l.source] || 0) + 1; return acc; }, {});
  const bySource = Object.entries(sourceCounts).sort((a, b) => b[1] - a[1]);
  const maxSrc   = Math.max(...bySource.map(([,v]) => v), 1);

  const statCards = [
    { label: 'Total pipeline',   value: `₹${(totalVal / 100000).toFixed(1)}L` },
    { label: 'Converted value',  value: `₹${(convVal / 100000).toFixed(1)}L` },
    { label: 'Win rate',         value: `${winRate}%` },
    { label: 'Average deal',     value: `₹${(avgDeal / 1000).toFixed(0)}K` },
  ];

  return (
    <div>
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        {statCards.map(c => (
          <div className="stat-card" key={c.label}>
            <div className="stat-card-label">{c.label}</div>
            <div className="stat-card-value">{c.value}</div>
          </div>
        ))}
      </div>

      <div className="analytics-grid">
        <div className="analytics-card">
          <h3>Leads by status</h3>
          <div className="bar-chart">
            {byStatus.map(row => (
              <div className="bar-row" key={row.label}>
                <div className="bar-row-header">
                  <span className="bar-row-label">{row.label}</span>
                  <span className="bar-row-value">{row.count} ({row.pct}%)</span>
                </div>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${row.pct}%`, background: row.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="analytics-card">
          <h3>Leads by source</h3>
          <div className="bar-chart">
            {bySource.map(([src, count], i) => {
              const pct = Math.round(count / maxSrc * 100);
              return (
                <div className="bar-row" key={src}>
                  <div className="bar-row-header">
                    <span className="bar-row-label">{src}</span>
                    <span className="bar-row-value">{count}</span>
                  </div>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${pct}%`, background: SOURCE_COLORS[i % SOURCE_COLORS.length] }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="analytics-card" style={{ gridColumn: '1 / -1' }}>
          <h3>Pipeline value breakdown</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, marginTop: 8 }}>
            {['new','contacted','converted','lost'].map(s => {
              const val = leads.filter(l => l.status === s).reduce((sum, l) => sum + (Number(l.value) || 0), 0);
              return (
                <div key={s} style={{ padding: '14px 16px', background: 'var(--gray-50)', borderRadius: 8, borderLeft: `3px solid ${BAR_COLORS[s]}` }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 600 }}>₹{(val / 1000).toFixed(0)}K</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
