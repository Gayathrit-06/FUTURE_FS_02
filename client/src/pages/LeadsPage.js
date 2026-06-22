import React, { useState, useEffect, useRef } from 'react';
import { leadsAPI, notesAPI } from '../api';
import StatusBadge from '../components/StatusBadge';

const STATUSES = ['new', 'contacted', 'converted', 'lost'];
const SOURCES  = ['Contact Form', 'Referral', 'LinkedIn', 'Google Ads', 'Cold Outreach', 'Other'];

const SEED_LEADS = [
  { _id: 'l1', name: 'Priya Sharma',  email: 'priya@webcraft.in',    phone: '+91 98765 43210', company: 'WebCraft Studio', source: 'Contact Form', status: 'new',       value: 45000,  createdAt: '2025-06-10T09:30:00Z' },
  { _id: 'l2', name: 'Arjun Mehta',   email: 'arjun@techflow.io',    phone: '+91 87654 32109', company: 'TechFlow Inc',    source: 'Referral',     status: 'contacted',  value: 120000, createdAt: '2025-06-08T14:00:00Z' },
  { _id: 'l3', name: 'Sana Qureshi',  email: 'sana@designlab.co',    phone: '+91 76543 21098', company: 'DesignLab',       source: 'LinkedIn',     status: 'converted',  value: 85000,  createdAt: '2025-06-05T11:15:00Z' },
  { _id: 'l4', name: 'Ravi Nair',     email: 'ravi@logixco.com',     phone: '+91 65432 10987', company: 'LogixCo',         source: 'Contact Form', status: 'contacted',  value: 60000,  createdAt: '2025-06-12T08:45:00Z' },
  { _id: 'l5', name: 'Meena Iyer',    email: 'meena@brightmedia.in', phone: '+91 54321 09876', company: 'Bright Media',    source: 'Google Ads',   status: 'lost',       value: 30000,  createdAt: '2025-06-03T16:20:00Z' },
  { _id: 'l6', name: 'Kiran Reddy',   email: 'kiran@startup.ai',     phone: '+91 43210 98765', company: 'StartupAI',       source: 'Contact Form', status: 'new',        value: 200000, createdAt: '2025-06-14T10:00:00Z' },
];

const SEED_NOTES = {
  l2: [{ _id: 'n1', text: 'Called Monday — interested in enterprise plan, wants demo next week.', author: 'Admin', createdAt: '2025-06-09T10:00:00Z' }],
  l3: [{ _id: 'n2', text: 'Contract signed. Kickoff scheduled June 20.', author: 'Admin', createdAt: '2025-06-06T09:00:00Z' }],
};

function fmtDate(ts) {
  return new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
function fmtDateTime(ts) {
  return new Date(ts).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}
function initials(name) {
  return (name || '').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

// ── Stat Cards ────────────────────────────────────────────────
function StatsBar({ leads }) {
  const total     = leads.length;
  const contacted = leads.filter(l => l.status === 'contacted').length;
  const converted = leads.filter(l => l.status === 'converted').length;
  const pipeline  = leads.reduce((s, l) => s + (Number(l.value) || 0), 0);
  const convRate  = total ? Math.round(converted / total * 100) : 0;

  const cards = [
    { label: 'Total Leads',    value: total,                              sub: 'All time',               color: 'blue',  icon: '👥' },
    { label: 'Contacted',      value: contacted,                          sub: `${total ? Math.round(contacted/total*100) : 0}% of total`, color: 'amber', icon: '📞' },
    { label: 'Converted',      value: converted,                          sub: `${convRate}% win rate`,  color: 'green', icon: '✅' },
    { label: 'Pipeline Value', value: `₹${(pipeline/100000).toFixed(1)}L`, sub: 'Across all leads',     color: 'blue',  icon: '💰' },
  ];

  return (
    <div className="stats-grid">
      {cards.map(c => (
        <div className="stat-card" key={c.label}>
          <div className="stat-card-header">
            <span className="stat-card-label">{c.label}</span>
            <div className={`stat-card-icon ${c.color}`} style={{ fontSize: 18 }}>{c.icon}</div>
          </div>
          <div className="stat-card-value">{c.value}</div>
          <div className="stat-card-sub">{c.sub}</div>
        </div>
      ))}
    </div>
  );
}

// ── Add / Edit Modal ──────────────────────────────────────────
function LeadModal({ lead, onClose, onSave }) {
  const empty = { name: '', email: '', phone: '', company: '', source: 'Contact Form', status: 'new', value: '' };
  const [form, setForm] = useState(lead ? { ...lead, value: lead.value || '' } : empty);
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) { setError('Name and email are required.'); return; }
    setSaving(true);
    try {
      let saved;
      if (lead) {
        saved = await leadsAPI.update(lead._id, form).catch(() => ({ ...lead, ...form }));
      } else {
        saved = await leadsAPI.create(form).catch(() => ({ _id: 'l' + Date.now(), ...form, createdAt: new Date().toISOString() }));
      }
      onSave(saved);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-lg">
        <div className="modal-header">
          <div>
            <h2>{lead ? 'Edit Lead' : 'Add New Lead'}</h2>
            <p>{lead ? 'Update the lead information below.' : 'Fill in the details to create a new lead.'}</p>
          </div>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-error">{error}</div>}
            <div className="form-row">
              <div className="form-group">
                <label className="form-label form-label-required">Full name</label>
                <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Priya Sharma" />
              </div>
              <div className="form-group">
                <label className="form-label form-label-required">Email</label>
                <input className="form-input" type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="priya@company.com" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-input" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+91 98765 43210" />
              </div>
              <div className="form-group">
                <label className="form-label">Company</label>
                <input className="form-input" value={form.company} onChange={e => set('company', e.target.value)} placeholder="Company name" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Source</label>
                <select className="form-select" value={form.source} onChange={e => set('source', e.target.value)}>
                  {SOURCES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-select" value={form.status} onChange={e => set('status', e.target.value)}>
                  {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Deal Value (₹)</label>
              <input className="form-input" type="number" value={form.value} onChange={e => set('value', e.target.value)} placeholder="50000" />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <span className="spinner" style={{ width: 14, height: 14 }} /> : null}
              {lead ? 'Save changes' : 'Add lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Detail Panel ──────────────────────────────────────────────
function LeadPanel({ lead, onClose, onUpdate, onEdit }) {
  const [tab,        setTab]       = useState('details');
  const [notes,      setNotes]     = useState([]);
  const [noteText,   setNoteText]  = useState('');
  const [addingNote, setAddingNote] = useState(false);
  const noteInputRef = useRef();

  useEffect(() => {
    async function loadNotes() {
      try {
        const data = await notesAPI.getAll(lead._id);
        setNotes(data);
      } catch {
        setNotes(SEED_NOTES[lead._id] || []);
      }
    }
    loadNotes();
  }, [lead._id]);

  async function handleStatusChange(status) {
    try { await leadsAPI.updateStatus(lead._id, status); } catch {}
    onUpdate({ ...lead, status });
  }

  async function handleAddNote() {
    if (!noteText.trim()) return;
    setAddingNote(true);
    try {
      const note = await notesAPI.create(lead._id, noteText.trim());
      setNotes(prev => [note, ...prev]);
    } catch {
      setNotes(prev => [{
        _id: 'n' + Date.now(),
        text: noteText.trim(),
        author: 'Admin',
        createdAt: new Date().toISOString(),
      }, ...prev]);
    }
    setNoteText('');
    setAddingNote(false);
    noteInputRef.current?.focus();
  }

  async function handleDeleteNote(noteId) {
    try { await notesAPI.delete(lead._id, noteId); } catch {}
    setNotes(prev => prev.filter(n => n._id !== noteId));
  }

  return (
    <>
      <div className="panel-overlay" onClick={onClose} />
      <div className="panel">
        <div className="panel-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="panel-avatar">{initials(lead.name)}</div>
            <div className="panel-header-info">
              <h3>{lead.name}</h3>
              <p>{lead.company} · Added {fmtDate(lead.createdAt)}</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            <button className="btn btn-secondary btn-sm" onClick={() => onEdit(lead)}>Edit</button>
            <button className="btn btn-ghost btn-icon btn-sm" onClick={onClose}>✕</button>
          </div>
        </div>

        <div className="panel-tabs">
          {['details', 'notes'].map(t => (
            <button key={t} className={`panel-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}{t === 'notes' ? ` (${notes.length})` : ''}
            </button>
          ))}
        </div>

        <div className="panel-body">
          {/* ── Details Tab ── */}
          {tab === 'details' && (
            <>
              <div className="panel-section">
                <div className="panel-section-title">Status</div>
                <div className="status-buttons">
                  {STATUSES.map(s => (
                    <button
                      key={s}
                      className={`status-btn status-btn-${s} ${lead.status === s ? 'active' : ''}`}
                      onClick={() => handleStatusChange(s)}
                    >
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="panel-section">
                <div className="panel-section-title">Contact Details</div>
                <div className="detail-list">
                  {[
                    { label: 'Email',   value: lead.email },
                    { label: 'Phone',   value: lead.phone || '—' },
                    { label: 'Company', value: lead.company },
                    { label: 'Source',  value: <span className="source-tag">{lead.source}</span> },
                    { label: 'Value',   value: `₹${Number(lead.value || 0).toLocaleString('en-IN')}` },
                    { label: 'Added',   value: fmtDate(lead.createdAt) },
                  ].map(row => (
                    <div className="detail-row" key={row.label}>
                      <span className="detail-row-label">{row.label}</span>
                      <span className="detail-row-value">{row.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* ── Notes Tab ── */}
          {tab === 'notes' && (
            <div className="panel-section">
              <div className="panel-section-title">Follow-up Notes</div>
              {notes.length === 0 && (
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: 12 }}>
                  No notes yet. Add one below.
                </p>
              )}
              <div className="notes-list">
                {notes.map(note => (
                  <div className="note-card" key={note._id}>
                    <p>{note.text}</p>
                    <div className="note-card-meta">
                      <span>{note.author} · {fmtDateTime(note.createdAt)}</span>
                      <button className="btn btn-ghost btn-icon btn-sm" onClick={() => handleDeleteNote(note._id)} title="Delete note">🗑</button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="note-add-row">
                <input
                  ref={noteInputRef}
                  className="form-input"
                  value={noteText}
                  onChange={e => setNoteText(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAddNote()}
                  placeholder="Add a note or follow-up action…"
                />
                <button className="btn btn-primary" onClick={handleAddNote} disabled={addingNote || !noteText.trim()}>
                  {addingNote ? '…' : '+ Add'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

// ── Main Leads Page ───────────────────────────────────────────
export default function LeadsPage() {
  const [leads,        setLeads]       = useState(SEED_LEADS);
  const [loading,      setLoading]     = useState(true);
  const [search,       setSearch]      = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [selectedLead, setSelectedLead] = useState(null);
  const [editingLead,  setEditingLead]  = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    async function fetchLeads() {
      try {
        const data = await leadsAPI.getAll();
        if (data?.length) setLeads(data);
      } catch {}
      setLoading(false);
    }
    fetchLeads();
  }, []);

  const sources = [...new Set(leads.map(l => l.source))];

  const filtered = leads.filter(l => {
    const q = search.toLowerCase();
    const matchQ   = !q || l.name.toLowerCase().includes(q) || l.email.toLowerCase().includes(q) || l.company.toLowerCase().includes(q);
    const matchS   = statusFilter === 'all' || l.status === statusFilter;
    const matchSrc = sourceFilter === 'all' || l.source === sourceFilter;
    return matchQ && matchS && matchSrc;
  }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  function handleSave(saved) {
    setLeads(prev => {
      const exists = prev.find(l => l._id === saved._id);
      return exists ? prev.map(l => l._id === saved._id ? saved : l) : [saved, ...prev];
    });
    setShowAddModal(false);
    setEditingLead(null);
    setSelectedLead(saved);
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this lead?')) return;
    try { await leadsAPI.delete(id); } catch {}
    setLeads(prev => prev.filter(l => l._id !== id));
    if (selectedLead?._id === id) setSelectedLead(null);
  }

  function handleUpdate(updated) {
    setLeads(prev => prev.map(l => l._id === updated._id ? updated : l));
    setSelectedLead(updated);
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
        <span className="spinner" style={{ width: 24, height: 24 }} />
      </div>
    );
  }

  return (
    <div>
      <StatsBar leads={leads} />

      <div className="table-container">
        <div className="table-toolbar">
          <div className="table-toolbar-left">
            <div className="search-input-wrap">
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                className="form-input"
                placeholder="Search leads…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <select className="form-select" style={{ width: 'auto' }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option value="all">All statuses</option>
              {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
            </select>

            <select className="form-select" style={{ width: 'auto' }} value={sourceFilter} onChange={e => setSourceFilter(e.target.value)}>
              <option value="all">All sources</option>
              {sources.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>

          <div className="table-toolbar-right">
            <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{filtered.length} lead{filtered.length !== 1 ? 's' : ''}</span>
            <button className="btn btn-primary btn-sm" onClick={() => { setEditingLead(null); setShowAddModal(true); }}>
              + Add lead
            </button>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Lead</th>
              <th>Company</th>
              <th>Source</th>
              <th>Status</th>
              <th>Value</th>
              <th>Added</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7}>
                  <div className="table-empty">
                    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                    </svg>
                    <p>No leads match your filters</p>
                  </div>
                </td>
              </tr>
            )}
            {filtered.map(lead => (
              <tr key={lead._id} onClick={() => setSelectedLead(lead)}>
                <td>
                  <div className="lead-name-cell">{lead.name}</div>
                  <div className="lead-email-cell">{lead.email}</div>
                </td>
                <td>{lead.company}</td>
                <td><span className="source-tag">{lead.source}</span></td>
                <td><StatusBadge status={lead.status} /></td>
                <td>₹{Number(lead.value || 0).toLocaleString('en-IN')}</td>
                <td style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>{fmtDate(lead.createdAt)}</td>
                <td>
                  <div className="row-actions" onClick={e => e.stopPropagation()}>
                    <button className="btn btn-ghost btn-icon btn-sm" title="Edit" onClick={() => { setEditingLead(lead); setShowAddModal(true); }}>✏️</button>
                    <button className="btn btn-ghost btn-icon btn-sm" title="Delete" onClick={() => handleDelete(lead._id)}>🗑</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="table-footer">
          <span>Showing {filtered.length} of {leads.length} leads</span>
        </div>
      </div>

      {selectedLead && (
        <LeadPanel
          lead={selectedLead}
          onClose={() => setSelectedLead(null)}
          onUpdate={handleUpdate}
          onEdit={lead => { setEditingLead(lead); setShowAddModal(true); setSelectedLead(null); }}
        />
      )}

      {showAddModal && (
        <LeadModal
          lead={editingLead}
          onClose={() => { setShowAddModal(false); setEditingLead(null); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}