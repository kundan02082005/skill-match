import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('skillmatch_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('skillmatch_token')));

  const persistSession = (token, userData) => {
    localStorage.setItem('skillmatch_token', token);
    localStorage.setItem('skillmatch_user', JSON.stringify(userData));
    setUser(userData);
  };

  const refreshUser = async () => {
    const token = localStorage.getItem('skillmatch_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const { data } = await api.get('/auth/me');
      localStorage.setItem('skillmatch_user', JSON.stringify(data.user));
      setUser(data.user);
      return data.user;
    } catch {
      localStorage.removeItem('skillmatch_token');
      localStorage.removeItem('skillmatch_user');
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (portal, credentials) => {
    const { data } = await api.post(`/auth/${portal}/login`, credentials);
    persistSession(data.token, data.user);
    return data.user;
  };

  const register = async (portal, payload) => {
    const { data } = await api.post(`/auth/${portal}/register`, payload);
    persistSession(data.token, data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('skillmatch_token');
    localStorage.removeItem('skillmatch_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
