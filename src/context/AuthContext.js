/**
 * Local authentication context backed by AsyncStorage.
 * No backend required — registered accounts and the active session persist
 * across app restarts so students stay logged in.
 */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const USERS_STORAGE_KEY = '@mathlens/users_v1';
const SESSION_STORAGE_KEY = '@mathlens/current_user_v1';

const AuthContext = createContext(null);

async function safeReadJson(key, fallback) {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch (err) {
    console.warn(`MathLens storage read error (${key}):`, err);
    return fallback;
  }
}

async function safeWriteJson(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return { ok: true };
  } catch (err) {
    console.warn(`MathLens storage write error (${key}):`, err);
    return { ok: false, error: 'Could not save account data on this device. Check storage space and try again.' };
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [storageError, setStorageError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const savedUser = await safeReadJson(SESSION_STORAGE_KEY, null);
        if (active && savedUser && savedUser.email) {
          setUser(savedUser);
        }
      } catch (err) {
        if (active) {
          setStorageError('Unable to restore saved session.');
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const register = useCallback(async ({ name, email, password }) => {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const trimmedName = String(name || '').trim();
    const rawPassword = String(password || '');

    const users = await safeReadJson(USERS_STORAGE_KEY, []);
    const safeUsers = Array.isArray(users) ? users : [];

    const existing = safeUsers.find(
      (u) => u && String(u.email || '').toLowerCase() === normalizedEmail
    );
    if (existing) {
      return { ok: false, error: 'Email already registered. Please log in instead.' };
    }

    const newUser = {
      id: `user-${Date.now()}`,
      name: trimmedName,
      email: normalizedEmail,
      password: rawPassword,
      createdAt: new Date().toISOString(),
    };

    const nextUsers = [...safeUsers, newUser];
    const saveUsersResult = await safeWriteJson(USERS_STORAGE_KEY, nextUsers);
    if (!saveUsersResult.ok) {
      return { ok: false, error: saveUsersResult.error };
    }

    const publicUser = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      createdAt: newUser.createdAt,
    };

    const saveSessionResult = await safeWriteJson(SESSION_STORAGE_KEY, publicUser);
    if (!saveSessionResult.ok) {
      return { ok: false, error: saveSessionResult.error };
    }

    setStorageError('');
    return { ok: true, user: publicUser };
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const rawPassword = String(password || '');

    const users = await safeReadJson(USERS_STORAGE_KEY, []);
    const safeUsers = Array.isArray(users) ? users : [];

    const matched = safeUsers.find(
      (u) => u && String(u.email || '').toLowerCase() === normalizedEmail
    );
    if (!matched) {
      return { ok: false, error: 'No account found with that email. Please register first.' };
    }
    if (matched.password !== rawPassword) {
      return { ok: false, error: 'Wrong password. Please check and try again.' };
    }

    const publicUser = {
      id: matched.id,
      name: matched.name,
      email: matched.email,
      createdAt: matched.createdAt,
    };

    const saveSessionResult = await safeWriteJson(SESSION_STORAGE_KEY, publicUser);
    if (!saveSessionResult.ok) {
      return { ok: false, error: saveSessionResult.error };
    }

    setStorageError('');
    return { ok: true, user: publicUser };
  }, []);

  const activateSession = useCallback((nextUser) => {
    setUser(nextUser || null);
  }, []);

  const logout = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(SESSION_STORAGE_KEY);
    } catch (err) {
      console.warn('MathLens logout storage error:', err);
      return { ok: false, error: 'Could not clear the saved session on this device.' };
    }
    setUser(null);
    return { ok: true };
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      storageError,
      register,
      login,
      activateSession,
      logout,
    }),
    [user, isLoading, storageError, register, login, activateSession, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return ctx;
}
