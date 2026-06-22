// ─────────────────────────────────────────────────────────────
// api.js  — Centralised API service
// Base URL reads from env so you can swap staging/prod easily.
// ─────────────────────────────────────────────────────────────

const BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// ── Auth header helper ──────────────────────────────────────
function authHeaders() {
  const token = localStorage.getItem('crm_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// ── Generic request wrapper ─────────────────────────────────
async function request(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: authHeaders(),
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  if (res.status === 401) {
    localStorage.removeItem('crm_token');
    window.location.reload();
  }

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

// ── Auth ────────────────────────────────────────────────────
export const authAPI = {
  login: (email, password) =>
    request('POST', '/auth/login', { email, password }),
};

// ── Leads ───────────────────────────────────────────────────
export const leadsAPI = {
  getAll: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request('GET', `/leads${qs ? '?' + qs : ''}`);
  },
  getOne:  (id)  => request('GET',    `/leads/${id}`),
  create:  (data) => request('POST',   '/leads', data),
  update:  (id, data) => request('PUT', `/leads/${id}`, data),
  delete:  (id)  => request('DELETE', `/leads/${id}`),
  updateStatus: (id, status) => request('PATCH', `/leads/${id}/status`, { status }),
};

// ── Notes ───────────────────────────────────────────────────
export const notesAPI = {
  getAll: (leadId) => request('GET', `/leads/${leadId}/notes`),
  create: (leadId, text) =>
    request('POST', `/leads/${leadId}/notes`, { text }),
  delete: (leadId, noteId) =>
    request('DELETE', `/leads/${leadId}/notes/${noteId}`),
};

// ── Analytics ───────────────────────────────────────────────
export const analyticsAPI = {
  getSummary: () => request('GET', '/analytics/summary'),
};
