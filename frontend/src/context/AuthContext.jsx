import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../api/client';

const AuthContext = createContext(null);

const TOKEN_KEY  = 'frs_token';
const USER_KEY   = 'frs_user';

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(() => {
    try { return JSON.parse(localStorage.getItem(USER_KEY)); }
    catch { return null; }
  });
  const [token, setToken]     = useState(() => localStorage.getItem(TOKEN_KEY));
  const [loading, setLoading] = useState(false);

  const isAdmin    = user?.userType === 'A';
  const isCustomer = user?.userType === 'C';
  const isLoggedIn = !!token;

  const login = useCallback(async (userId, password) => {
    setLoading(true);
    try {
      const res = await authApi.login(userId, password);
      const { token: t, ...userData } = res.data.data;
      localStorage.setItem(TOKEN_KEY, t);
      localStorage.setItem(USER_KEY, JSON.stringify(userData));
      setToken(t);
      setUser(userData);
      return { success: true, userType: userData.userType };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Login failed' };
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try { await authApi.logout(); } catch (_) {}
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const changePassword = useCallback(async (oldPassword, newPassword) => {
    return authApi.changePassword(oldPassword, newPassword);
  }, []);

  return (
    <AuthContext.Provider value={{
      user, token, loading, isAdmin, isCustomer, isLoggedIn,
      login, logout, changePassword,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
