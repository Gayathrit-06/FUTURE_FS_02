import React from 'react';

const STATUS_CONFIG = {
  new:       { label: 'New',       className: 'badge-new' },
  contacted: { label: 'Contacted', className: 'badge-contacted' },
  converted: { label: 'Converted', className: 'badge-converted' },
  lost:      { label: 'Lost',      className: 'badge-lost' },
};

export default function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.new;
  return (
    <span className={`badge ${cfg.className}`}>
      <span className="badge-dot" />
      {cfg.label}
    </span>
  );
}
