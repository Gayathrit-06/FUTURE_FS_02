import React, { createContext, useContext, useState, useCallback } from 'react';
import LoginPage   from './pages/LoginPage';
import LeadsPage   from './pages/LeadsPage';
import PipelinePage from './pages/PipelinePage';
import AnalyticsPage from './pages/AnalyticsPage';
import Sidebar     from './components/Sidebar';
import Topbar      from './components/Topbar';

// ── Auth Context ─────────────────────────────────────────────
export const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

// ── App Shell ────────────────────────────────────────────────
export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('crm_token'));
  const [user,  setUser]  = useState(() => {
    try { return JSON.parse(localStorage.getItem('crm_user')); } catch { return null; }
  });
  const [currentPage, setCurrentPage] = useState('leads');

  const login = useCallback((token, user) => {
    localStorage.setItem('crm_token', token);
    localStorage.setItem('crm_user',  JSON.stringify(user));
    setToken(token);
    setUser(user);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('crm_token');
    localStorage.removeItem('crm_user');
    setToken(null);
    setUser(null);
  }, []);

  const pages = { leads: LeadsPage, pipeline: PipelinePage, analytics: AnalyticsPage };
  const PageComponent = pages[currentPage] || LeadsPage;

  if (!token) {
    return (
      <AuthContext.Provider value={{ token, user, login, logout }}>
        <LoginPage />
      </AuthContext.Provider>
    );
  }

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      <div className="app-layout">
        <Sidebar currentPage={currentPage} onNavigate={setCurrentPage} onLogout={logout} user={user} />
        <div className="main-content">
          <Topbar currentPage={currentPage} user={user} onLogout={logout} />
          <div className="page-content">
            <PageComponent />
          </div>
        </div>
      </div>
    </AuthContext.Provider>
  );
}
