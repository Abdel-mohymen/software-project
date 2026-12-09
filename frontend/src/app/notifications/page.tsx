'use client';

import React, { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export default function NotificationsPage() {
  const { refreshUser } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ data: any[] }>('/api/notifications?limit=30');
      setItems(res.data || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markRead = async (id: string) => {
    await apiFetch(`/api/notifications/${id}/read`, { method: 'PATCH' });
    setItems((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    await refreshUser();
  };

  const markAll = async () => {
    await apiFetch('/api/notifications/read-all', { method: 'PATCH' });
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    await refreshUser();
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between">
        <h1 className="flex items-center gap-2 font-serif text-3xl font-semibold text-espresso">
          <Bell className="h-6 w-6 text-terracotta" /> Notifications
        </h1>
        <button onClick={markAll} className="btn-outline">
          <CheckCheck className="h-4 w-4" /> Mark all read
        </button>
      </div>

      {loading ? (
        <div className="mt-6 space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-sand" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-6 card-editorial text-center text-sm text-warm-muted">
          You have no notifications yet.
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {items.map((n) => (
            <div
              key={n._id}
              className={`card-editorial flex items-start justify-between gap-4 ${
                n.isRead ? 'opacity-75' : 'border-terracotta/40 bg-white'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  {!n.isRead && <span className="h-2 w-2 rounded-full bg-terracotta" />}
                  <h3 className="font-semibold text-espresso">{n.title}</h3>
                </div>
                <p className="mt-1 text-sm text-warm-muted">{n.message}</p>
                <p className="mt-2 text-xs text-warm-muted/70">
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </div>
              {!n.isRead && (
                <button
                  onClick={() => markRead(n._id)}
                  className="shrink-0 text-xs font-medium text-olive hover:underline"
                >
                  Mark read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
