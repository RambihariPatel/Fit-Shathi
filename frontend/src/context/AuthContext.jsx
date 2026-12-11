import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('fitsaathi_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('fitsaathi_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('fitsaathi_token')));

  const saveSession = useCallback((newToken, newUser) => {
    if (newToken) {
      localStorage.setItem('fitsaathi_token', newToken);
      setToken(newToken);
    }
    if (newUser) {
      localStorage.setItem('fitsaathi_user', JSON.stringify(newUser));
      setUser(newUser);
    }
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem('fitsaathi_token');
    localStorage.removeItem('fitsaathi_user');
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!localStorage.getItem('fitsaathi_token')) {
      setLoading(false);
      return null;
    }
    try {
      const { data } = await api.get('/auth/me');
      saveSession(null, data.user);
      return data.user;
    } catch {
      clearSession();
      return null;
    } finally {
      setLoading(false);
    }
  }, [saveSession, clearSession]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    saveSession(data.token, data.user);
    return data;
  };

  const login = async (payload) => {
    const { data } = await api.post('/auth/login', payload);
    saveSession(data.token, data.user);
    return data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore network error on logout
    } finally {
      clearSession();
    }
  };

  const updateUserLocal = useCallback(
    (updatedUser) => {
      saveSession(null, updatedUser);
    },
    [saveSession]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        register,
        login,
        logout,
        refreshUser,
        updateUserLocal,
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
