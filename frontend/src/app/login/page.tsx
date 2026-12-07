'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch<{ user: any }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      await refreshUser();
      if (res.user?.mustChangePassword) {
        router.push('/change-password');
      } else if (res.user?.role === 'admin') {
        router.push('/admin');
      } else if (res.user?.role === 'airline_moderator') {
        router.push('/moderator/airline');
      } else if (res.user?.role === 'hotel_moderator') {
        router.push('/moderator/hotel');
      } else {
        router.push('/');
      }
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="card-editorial">
        <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
          Welcome Back
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-espresso">
          Sign in to NomadAtlas
        </h1>
        <p className="mt-2 text-sm text-warm-muted">
          Authenticated via secure httpOnly cookies with 30-minute sliding sessions.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-warm-muted">
              Email Address
            </label>
            <input
              type="email"
              required
              className="input-field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="traveler@giu-travel.com"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-warm-muted">
              Password
            </label>
            <input
              type="password"
              required
              className="input-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between text-xs text-warm-muted">
          <Link href="/forgot-password" className="text-terracotta hover:underline">
            Forgot password?
          </Link>
          <Link href="/register" className="font-medium text-olive hover:underline">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}
