import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('riq_token'));

  useEffect(() => {
    if (!localStorage.getItem('riq_token')) return;
    api.get('/auth/me').then((r) => setUser(r.data.user)).catch(() => localStorage.removeItem('riq_token')).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const onLogout = () => setUser(null);
    window.addEventListener('riq:logout', onLogout);
    return () => window.removeEventListener('riq:logout', onLogout);
  }, []);

  const finish = (data) => { localStorage.setItem('riq_token', data.token); setUser(data.user); return data.user; };
  const login = useCallback(async (email, password) => finish((await api.post('/auth/login', { email, password })).data), []);
  const register = useCallback(async (payload) => finish((await api.post('/auth/register', payload)).data), []);
  const logout = useCallback(() => { localStorage.removeItem('riq_token'); setUser(null); }, []);

  const value = useMemo(() => ({ user, setUser, loading, login, register, logout }), [user, loading, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
