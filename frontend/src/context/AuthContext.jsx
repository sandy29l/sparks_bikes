import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api, { USER_TOKEN_KEY, ADMIN_TOKEN_KEY } from '../services/api';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

// One provider for both sessions: the customer session and the (separate) admin session.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = (key, set) => (localStorage.getItem(key)
      ? api.get('/auth/me', { headers: { Authorization: `Bearer ${localStorage.getItem(key)}` } }).then((r) => set(r.data.user)).catch(() => localStorage.removeItem(key))
      : Promise.resolve());
    Promise.all([load(USER_TOKEN_KEY, setUser), load(ADMIN_TOKEN_KEY, (u) => (u.role === 'admin' ? setAdmin(u) : localStorage.removeItem(ADMIN_TOKEN_KEY)))]).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const h = (e) => (e.detail === 'admin' ? setAdmin(null) : setUser(null));
    window.addEventListener('mr:unauthorized', h);
    return () => window.removeEventListener('mr:unauthorized', h);
  }, []);

  const accept = (key, set) => ({ data }) => { localStorage.setItem(key, data.token); set(data.user); return data.user; };

  const value = useMemo(() => ({
    user, admin, loading,
    login: (email, password) => api.post('/auth/login', { email, password }).then(accept(USER_TOKEN_KEY, setUser)),
    register: (form) => api.post('/auth/register', form).then(accept(USER_TOKEN_KEY, setUser)),
    resetPassword: (token, password) => api.post(`/auth/reset-password/${token}`, { password }).then(accept(USER_TOKEN_KEY, setUser)),
    logout: () => { localStorage.removeItem(USER_TOKEN_KEY); setUser(null); },
    setUser,
    adminLogin: (email, password) => api.post('/auth/admin-login', { email, password }).then(accept(ADMIN_TOKEN_KEY, setAdmin)),
    adminLogout: () => { localStorage.removeItem(ADMIN_TOKEN_KEY); setAdmin(null); },
  }), [user, admin, loading]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
