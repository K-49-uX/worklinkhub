import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api/axios.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('worklinkhub_user') || 'null'); } catch { return null; }
  });
  const [token, setToken] = useState(() => localStorage.getItem('worklinkhub_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('worklinkhub_token')));

  useEffect(() => {
    let active = true;
    if (!token) { setLoading(false); return undefined; }
    api.get('/auth/me').then(({ data }) => {
      if (!active) return;
      const current = data.user || data;
      setUser(current);
      localStorage.setItem('worklinkhub_user', JSON.stringify(current));
    }).catch(() => {
      if (!active) return;
      setUser(null);
      setToken(null);
      localStorage.removeItem('worklinkhub_token');
      localStorage.removeItem('worklinkhub_user');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const acceptSession = (data) => {
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem('worklinkhub_token', data.token);
    localStorage.setItem('worklinkhub_user', JSON.stringify(data.user));
  };
  const login = async (credentials, { requiredRole } = {}) => {
    const { data } = await api.post('/auth/login', credentials);
    if (!requiredRole || data.user?.role === requiredRole) acceptSession(data);
    return data;
  };
  const register = async (details) => { const { data } = await api.post('/auth/register', details); acceptSession(data); return data; };
  const registerOrganization = async (details) => { const { data } = await api.post('/auth/register-org', details); acceptSession(data); return data; };
  const logout = () => {
    setUser(null); setToken(null);
    localStorage.removeItem('worklinkhub_token');
    localStorage.removeItem('worklinkhub_user');
  };
  const value = useMemo(() => ({ user, token, loading, login, register, registerOrganization, logout }), [user, token, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
