import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, tokenStore, setAuthFailureHandler } from '../api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true while restoring session

  const logoutLocal = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    setAuthFailureHandler(logoutLocal);
    if (!tokenStore.get().access) return setLoading(false);
    api('/auth/me')
      .then((d) => setUser(d.user))
      .catch(logoutLocal)
      .finally(() => setLoading(false));
  }, [logoutLocal]);

  const handleAuth = (data) => {
    tokenStore.set(data.accessToken, data.refreshToken);
    setUser(data.user);
    return data.user;
  };

  const login = async (email, password) =>
    handleAuth(await api('/auth/login', { method: 'POST', body: { email, password } }));

  const register = async (name, email, password) =>
    handleAuth(await api('/auth/register', { method: 'POST', body: { name, email, password } }));

  const logout = async () => {
    try { await api('/auth/logout', { method: 'POST' }); } catch { /* ignore */ }
    logoutLocal();
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isAdmin: user?.role === 'admin' }}>
      {children}
    </AuthContext.Provider>
  );
}
