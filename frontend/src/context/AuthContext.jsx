'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, login as apiLogin, logout as apiLogout, register as apiRegister } from '@/lib/api';

const AuthContext = createContext({
  user: null,
  loading: true,
  refreshUser: async () => null,
  loginUser: async () => null,
  registerUser: async () => null,
  logoutUser: async () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const me = await api('/auth/me');
      setUser(me);
      return me;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api('/auth/me')
      .then(me => {
        if (active) setUser(me);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const loginUser = useCallback(
    async (email, password, rememberMe = false) => {
      await apiLogin(email, password, rememberMe);
      return refreshUser();
    },
    [refreshUser]
  );

  const registerUser = useCallback(
    async (name, email, password, termsAccepted = true, termsVersion = '2026-12') => {
      await apiRegister(name, email, password, termsAccepted, termsVersion);
      await apiLogin(email, password);
      return refreshUser();
    },
    [refreshUser]
  );

  const logoutUser = useCallback(async () => {
    try {
      await apiLogout();
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, refreshUser, loginUser, registerUser, logoutUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
