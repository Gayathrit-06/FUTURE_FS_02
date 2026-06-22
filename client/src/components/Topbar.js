import React from 'react';

const PAGE_TITLES = {
  leads:     { title: 'Leads',     sub: 'Manage all incoming leads' },
  pipeline:  { title: 'Pipeline',  sub: 'Visual kanban view' },
  analytics: { title: 'Analytics', sub: 'Metrics and performance' },
};

export default function Topbar({ currentPage }) {
  const { title, sub } = PAGE_TITLES[currentPage] || PAGE_TITLES.leads;
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <header className="topbar">
      <div className="topbar-left">
        <div>
          <div className="topbar-title">{title}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{sub}</div>
        </div>
      </div>
      <div className="topbar-right">
        <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{today}</span>
      </div>
    </header>
  );
}
