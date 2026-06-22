import React, { useState } from 'react';
import { useAuth } from '../App';
import { authAPI } from '../api';

export default function LoginPage() {
  const { login } = useAuth();
  const [email,    setEmail]    = useState('admin@leadcrm.io');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await authAPI.login(email, password);
      login(data.token, data.user);
    } catch (err) {
      // ── Demo mode: if backend is offline, allow demo login ──
      if (password === 'admin123') {
        login('demo-token', { name: 'Admin User', email, role: 'admin' });
      } else {
        setError(err.message || 'Invalid credentials. Try password: admin123');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <div className="login-logo-icon">📋</div>
          <div>
            <h1>LeadCRM</h1>
            <p>Client Lead Management</p>
          </div>
        </div>

        <h2>Welcome back</h2>
        <p>Sign in to your admin panel</p>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 16 }}>
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Email address</label>
            <input
              type="email"
              className="form-input"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="admin@leadcrm.io"
              required
              autoFocus
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={loading}
            style={{ width: '100%', marginTop: 4 }}
          >
            {loading ? <span className="spinner" style={{ width: 16, height: 16 }} /> : null}
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        
      </div>
    </div>
  );
}
