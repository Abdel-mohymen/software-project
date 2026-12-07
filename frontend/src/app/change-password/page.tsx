'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export default function ChangePasswordPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    setLoading(true);
    try {
      const res = await apiFetch<{ message: string }>('/api/auth/change-password', {
        method: 'PATCH',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setMsg(res.message);
      await refreshUser();
      setTimeout(() => router.push('/profile'), 1000);
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="card-editorial">
        <h1 className="font-serif text-2xl font-semibold text-espresso">
          Update Password
        </h1>
        <p className="mt-1 text-sm text-warm-muted">
          Required on first login for newly created moderators or admin-reset accounts.
        </p>
        {err && <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{err}</div>}
        {msg && <div className="mt-4 rounded-xl bg-olive/10 p-3 text-sm text-olive-dark">{msg}</div>}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <input
            type="password"
            required
            className="input-field"
            placeholder="Current / temporary password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <input
            type="password"
            required
            minLength={8}
            className="input-field"
            placeholder="New password (8+ chars, letter & digit)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Updating...' : 'Save New Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
