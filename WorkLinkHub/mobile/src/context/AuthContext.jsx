import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../api/axios.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const [t, u] = await Promise.all([
          AsyncStorage.getItem('worklinkhub_token'),
          AsyncStorage.getItem('worklinkhub_user'),
        ]);
        if (t && u && active) {
          setToken(t);
          setUser(JSON.parse(u));
        }
      } catch (e) {
        // Ignore
      } finally {
        if (active) setLoading(false);
      }
    };
    init();
    return () => {
      active = false;
    };
  }, []);

  const acceptSession = async (data) => {
    setToken(data.token);
    setUser(data.user);
    await AsyncStorage.setItem('worklinkhub_token', data.token);
    await AsyncStorage.setItem(
      'worklinkhub_user',
      JSON.stringify(data.user)
    );
  };

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    acceptSession(data);
    return data;
  };

  const register = async (details) => {
    const { data } = await api.post('/auth/register', details);
    acceptSession(data);
    return data;
  };

  const registerOrganization = async (details) => {
    const { data } = await api.post('/auth/register-org', details);
    return data;
  };

  const updateUser = async (changes) => {
    const updatedUser = { ...user, ...changes };
    await AsyncStorage.setItem('worklinkhub_user', JSON.stringify(updatedUser));
    setUser(updatedUser);
    return updatedUser;
  };

  const logout = async () => {
    setUser(null);
    setToken(null);
    try {
      await AsyncStorage.multiRemove([
        'worklinkhub_token',
        'worklinkhub_user',
      ]);
    } catch (e) {
      // Ignore
    }
  };

  const value = useMemo(
    () => ({ user, token, loading, login, register, registerOrganization, updateUser, logout }),
    [user, token, loading]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};