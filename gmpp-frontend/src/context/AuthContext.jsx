import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../api/services';
import { setToken, setRefreshToken, clearTokens } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const u = localStorage.getItem('gmpp_user');
      return u ? JSON.parse(u) : null;
    } catch { return null; }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // ── Theme (dark / light) ─────────────────────────────────────────────
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('gmpp_theme') || 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('gmpp_theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  // ── Auth ─────────────────────────────────────────────────────────────
  const login = async (email, motDePasse) => {
    setLoading(true);
    setError('');
    try {
      const data = await authApi.login(email, motDePasse);
      setToken(data.accessToken);
      setRefreshToken(data.refreshToken);
      const userData = {
        id: data.userId,
        name: data.nomComplet,
        email: data.email,
        role: data.role,
      };
      localStorage.setItem('gmpp_user', JSON.stringify(userData));
      setUser(userData);
      return true;
    } catch (e) {
      setError(e.message || 'Identifiants incorrects');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    // FIX: on essaie de notifier le backend mais on nettoie localement dans tous les cas
    try { await authApi.logout(); } catch (_) {}
    clearTokens();
    setUser(null);
  };

  const hasRole = (...roles) => user && roles.includes(user.role);
  const isAdmin = () => hasRole('ADMIN');
  const isResponsable = () => hasRole('ADMIN', 'RESPONSABLE_MAINTENANCE');
  const isChef = () => hasRole('ADMIN', 'RESPONSABLE_MAINTENANCE', 'CHEF_EQUIPE');

  return (
    <AuthContext.Provider value={{ user, loading, error, login, logout, hasRole, isAdmin, isResponsable, isChef, theme, toggleTheme }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
