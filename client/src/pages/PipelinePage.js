import React, { useState, useEffect } from 'react';
import { leadsAPI } from '../api';
import StatusBadge from '../components/StatusBadge';

const COLUMNS = [
  { key: 'new',       label: 'New',       color: '#3B82F6' },
  { key: 'contacted', label: 'Contacted', color: '#F59E0B' },
  { key: 'converted', label: 'Converted', color: '#10B981' },
  { key: 'lost',      label: 'Lost',      color: '#EF4444' },
];

const SEED = [
  { _id: 'l1', name: 'Priya Sharma',  company: 'WebCraft Studio', source: 'Contact Form', status: 'new',       value: 45000  },
  { _id: 'l2', name: 'Arjun Mehta',   company: 'TechFlow Inc',    source: 'Referral',     status: 'contacted',  value: 120000 },
  { _id: 'l3', name: 'Sana Qureshi',  company: 'DesignLab',       source: 'LinkedIn',     status: 'converted',  value: 85000  },
  { _id: 'l4', name: 'Ravi Nair',     company: 'LogixCo',         source: 'Contact Form', status: 'contacted',  value: 60000  },
  { _id: 'l5', name: 'Meena Iyer',    company: 'Bright Media',    source: 'Google Ads',   status: 'lost',       value: 30000  },
  { _id: 'l6', name: 'Kiran Reddy',   company: 'StartupAI',       source: 'Contact Form', status: 'new',        value: 200000 },
];

export default function PipelinePage() {
  const [leads, setLeads] = useState(SEED);

  useEffect(() => {
    leadsAPI.getAll().then(data => { if (data?.length) setLeads(data); }).catch(() => {});
  }, []);

  const byStatus = status => leads.filter(l => l.status === status);
  const totalVal = status => byStatus(status).reduce((s, l) => s + (Number(l.value) || 0), 0);

  return (
    <div>
      <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: 20 }}>
        Visual overview of your lead pipeline. Click a card to view details.
      </p>

      <div className="pipeline-board">
        {COLUMNS.map(col => {
          const colLeads = byStatus(col.key);
          const val = totalVal(col.key);
          return (
            <div className="pipeline-column" key={col.key}>
              <div className="pipeline-col-header">
                <h4 style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: col.color, display: 'inline-block' }} />
                  {col.label}
                </h4>
                <div className="pipeline-col-meta">
                  <span className="pipeline-count-badge">{colLeads.length}</span>
                </div>
              </div>

              <div style={{ padding: '8px 10px 4px', fontSize: '0.75rem', color: 'var(--text-muted)', borderBottom: '1px solid var(--border)' }}>
                ₹{(val / 1000).toFixed(0)}K pipeline
              </div>

              <div className="pipeline-col-body">
                {colLeads.length === 0 && (
                  <div className="pipeline-empty">No leads here</div>
                )}
                {colLeads.map(lead => (
                  <div className="pipeline-card" key={lead._id}>
                    <div className="pipeline-card-name">{lead.name}</div>
                    <div className="pipeline-card-company">{lead.company}</div>
                    <div className="pipeline-card-footer">
                      <span className="pipeline-card-value">₹{Number(lead.value || 0).toLocaleString('en-IN')}</span>
                      <span className="pipeline-card-source">{lead.source}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
