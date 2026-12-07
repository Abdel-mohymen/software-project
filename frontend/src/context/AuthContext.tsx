'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiFetch } from '@/lib/api';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: 'registered_user' | 'admin' | 'airline_moderator' | 'hotel_moderator';
  status: string;
  preferredCurrency: string;
  mustChangePassword?: boolean;
  assignedProviderType?: 'airline' | 'hotel' | null;
  assignedProviderId?: string | null;
}

interface AuthContextValue {
  user: SessionUser | null;
  loading: boolean;
  unreadNotifications: number;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  unreadNotifications: 0,
  refreshUser: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const refreshUser = useCallback(async () => {
    try {
      const me = await apiFetch<SessionUser>('/api/auth/me');
      setUser(me);
      try {
        const notifRes = await apiFetch<{ unreadCount: number }>('/api/notifications?limit=1');
        setUnreadNotifications(notifRes.unreadCount || 0);
      } catch {
        setUnreadNotifications(0);
      }
    } catch {
      setUser(null);
      setUnreadNotifications(0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const logout = async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setUser(null);
    setUnreadNotifications(0);
    window.location.href = '/';
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, unreadNotifications, refreshUser, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
