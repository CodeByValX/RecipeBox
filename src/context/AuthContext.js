import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import * as SecureStore from 'expo-secure-store';
import { api } from '../api';

const KEY = 'recipebox_session';
const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null); // { token, user }
  const [loading, setLoading] = useState(true);

  // Auto-login: restore the session from secure storage on app start
  useEffect(() => {
    (async () => {
      try {
        const raw = await SecureStore.getItemAsync(KEY);
        if (raw) setSession(JSON.parse(raw));
      } catch (e) {
        await SecureStore.deleteItemAsync(KEY).catch(() => {});
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const persist = useCallback(async (s) => {
    setSession(s);
    await SecureStore.setItemAsync(KEY, JSON.stringify(s));
  }, []);

  const login = async (username, password) => {
    const d = await api.login(username.trim(), password);
    const { accessToken, refreshToken, ...user } = d;
    await persist({ token: accessToken, user });
  };

  // DummyJSON simulates user creation (not stored on the server), so after a
  // successful POST we start a local session with the returned user object.
  const register = async ({ username, email, password }) => {
    const d = await api.register({ username: username.trim(), email: email.trim(), password, firstName: username.trim(), lastName: '' });
    await persist({ token: `sim-token-${d.id}`, user: { id: d.id, username: d.username, email: d.email, firstName: d.firstName, lastName: '', image: null } });
  };

  const logout = async () => {
    setSession(null);
    await SecureStore.deleteItemAsync(KEY).catch(() => {});
  };

  const updateUser = (patch) => persist({ ...session, user: { ...session.user, ...patch } });

  return (
    <AuthContext.Provider value={{ user: session?.user, token: session?.token, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}
