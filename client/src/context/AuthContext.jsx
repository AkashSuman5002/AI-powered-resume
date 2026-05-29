import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

const tokenKey = 'resume-builder-token';
const userKey = 'resume-builder-user';

const getStoredUser = () => {
  if (typeof window === 'undefined') {
    return null;
  }

  const rawUser = window.localStorage.getItem(userKey);
  return rawUser ? JSON.parse(rawUser) : null;
};

const getStoredToken = () => {
  if (typeof window === 'undefined') {
    return null;
  }

  return window.localStorage.getItem(tokenKey);
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(getStoredUser);
  const [token, setToken] = useState(getStoredToken);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        if (!token) {
          setLoading(false);
          return;
        }

        const profile = await authService.me();
        setUser(profile);
        window.localStorage.setItem(userKey, JSON.stringify(profile));
      } catch (_error) {
        setUser(null);
        setToken(null);
        window.localStorage.removeItem(tokenKey);
        window.localStorage.removeItem(userKey);
      } finally {
        setLoading(false);
      }
    };

    bootstrap();
  }, []);

  const persistAuth = (authData) => {
    setUser(authData);
    setToken(authData.token);
    window.localStorage.setItem(tokenKey, authData.token);
    window.localStorage.setItem(userKey, JSON.stringify(authData));
  };

  const login = async (credentials) => {
    const authData = await authService.login(credentials);
    persistAuth(authData);
    return authData;
  };

  const register = async (payload) => {
    const authData = await authService.register(payload);
    persistAuth(authData);
    return authData;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    window.localStorage.removeItem(tokenKey);
    window.localStorage.removeItem(userKey);
  };

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(token),
      login,
      register,
      logout
    }),
    [user, token, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
