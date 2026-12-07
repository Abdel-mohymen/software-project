'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { ConfirmModal } from '@/components/ConfirmModal';
import { Heart, KeyRound, Trash2 } from 'lucide-react';

export default function ProfilePage() {
  const { user, refreshUser, logout } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredCurrency, setPreferredCurrency] = useState('USD');
  const [currencies, setCurrencies] = useState<string[]>(['USD', 'EUR', 'GBP', 'EGP', 'AED', 'SAR', 'JPY']);
  const [favourites, setFavourites] = useState<any[]>([]);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    apiFetch<string[]>('/api/reference/currencies')
      .then((c) => { if (Array.isArray(c) && c.length) setCurrencies(c); })
      .catch(() => {});

    apiFetch<any>('/api/users/me')
      .then((profile) => {
        setName(profile.name || '');
        setPhone(profile.phone || '');
        setPreferredCurrency(profile.preferredCurrency || 'USD');
      })
      .catch(() => {});

    apiFetch<any[]>('/api/users/me/favourites')
      .then((favs) => setFavourites(favs || []))
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    setSaving(true);
    try {
      await apiFetch('/api/users/me', {
        method: 'PATCH',
        body: JSON.stringify({ name, phone, preferredCurrency }),
      });
      await refreshUser();
      setMsg('Profile updated successfully.');
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async () => {
    setErr('');
    try {
      await apiFetch('/api/users/me?confirm=true', { method: 'DELETE' });
      setConfirmOpen(false);
      await logout();
    } catch (e: any) {
      setConfirmOpen(false);
      setErr(e.message);
    }
  };

  const removeFav = async (id: string) => {
    try {
      await apiFetch(`/api/users/me/favourites/${id}`, { method: 'DELETE' });
      setFavourites((prev) => prev.filter((f) => f._id !== id));
    } catch {
      // ignore
    }
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="text-warm-muted">Please sign in to manage your profile.</p>
        <Link href="/login" className="btn-primary mt-4">Sign In</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="badge-olive">{user.role.replace('_', ' ')}</span>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-espresso">
            Account &amp; Preferences
          </h1>
        </div>
        <Link href="/change-password" className="btn-outline">
          <KeyRound className="h-4 w-4" />
          Change Password
        </Link>
      </div>

      {err && <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{err}</div>}
      {msg && <div className="mt-4 rounded-xl bg-olive/10 p-3 text-sm text-olive-dark">{msg}</div>}

      <div className="mt-6 grid gap-6 md:grid-cols-12">
        <form onSubmit={handleSave} className="card-editorial space-y-4 md:col-span-7">
          <h2 className="font-serif text-xl font-semibold">Profile Details</h2>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-warm-muted">Email</label>
            <input disabled value={user.email} className="input-field opacity-70" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-warm-muted">Full Name</label>
            <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-warm-muted">Phone Number</label>
            <input className="input-field" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+201001234567" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-warm-muted">Preferred Display Currency</label>
            <select
              className="input-field"
              value={preferredCurrency}
              onChange={(e) => setPreferredCurrency(e.target.value)}
            >
              {currencies.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        <div className="space-y-6 md:col-span-5">
          <div className="card-editorial">
            <h2 className="flex items-center gap-2 font-serif text-lg font-semibold">
              <Heart className="h-4 w-4 text-terracotta" /> Saved Favourites
            </h2>
            {favourites.length === 0 ? (
              <p className="mt-3 text-sm text-warm-muted">No saved hotels or itineraries yet.</p>
            ) : (
              <ul className="mt-3 space-y-2 text-sm">
                {favourites.map((f) => (
                  <li key={f._id} className="flex items-center justify-between rounded-lg bg-sand/60 px-3 py-2">
                    <Link
                      href={f.targetType === 'hotel' ? `/hotels/${f.targetId}` : `/itineraries/public/${f.targetId}`}
                      className="font-medium text-espresso hover:text-terracotta"
                    >
                      {f.targetType === 'hotel' ? 'Hotel' : 'Itinerary'} #{String(f.targetId).slice(-6)}
                    </Link>
                    <button onClick={() => removeFav(f._id)} className="text-xs text-red-700 hover:underline">
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="card-editorial border-red-200 bg-red-50/40">
            <h2 className="font-serif text-lg font-semibold text-red-900">Danger Zone</h2>
            <p className="mt-1 text-xs text-red-800/80">
              Deactivating hides your public posts and itineraries. Blocked if you have upcoming Confirmed bookings (ACC-12).
            </p>
            <button onClick={() => setConfirmOpen(true)} className="btn-danger mt-4 w-full">
              <Trash2 className="h-4 w-4" /> Deactivate Account
            </button>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={confirmOpen}
        title="Deactivate your account?"
        description="Your public posts and itineraries will be hidden and comments anonymized as Deleted user. This cannot be undone."
        confirmLabel="Yes, Deactivate"
        onConfirm={handleDeactivate}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
