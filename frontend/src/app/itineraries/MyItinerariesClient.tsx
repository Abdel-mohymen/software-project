'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Map, PlusCircle, Globe, Lock } from 'lucide-react';
import { apiFetch } from '@/lib/api';

export function MyItinerariesClient({
  initialItineraries,
  countries,
}: {
  initialItineraries: any[];
  countries: any[];
}) {
  const router = useRouter();
  const [itineraries, setItineraries] = useState(initialItineraries);
  const [title, setTitle] = useState('');
  const [country, setCountry] = useState(countries?.[0]?.code || 'EG');
  const [startDate, setStartDate] = useState('2026-12-20');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setLoading(true);
    try {
      const created = await apiFetch<any>('/api/itineraries', {
        method: 'POST',
        body: JSON.stringify({ title, countries: [country], startDate }),
      });
      setItineraries((prev) => [created, ...prev]);
      router.push(`/itineraries/${created._id}`);
    } catch (e: any) {
      setErr(e.message || 'Sign in first to create an itinerary.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="badge-olive">Personal Trip Planner</span>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-espresso">
            My Itineraries
          </h1>
        </div>
        <Link href="/itineraries/public" className="btn-outline">
          <Globe className="h-4 w-4" /> Browse Public Itineraries
        </Link>
      </div>

      {err && <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{err}</div>}

      <form onSubmit={handleCreate} className="mt-6 card-editorial grid gap-3 md:grid-cols-4">
        <input
          required
          className="input-field md:col-span-2"
          placeholder="Trip Title (e.g. 5 Days in Cairo & Paris)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <select className="input-field" value={country} onChange={(e) => setCountry(e.target.value)}>
          {countries.map((c) => (
            <option key={c.code} value={c.code}>{c.name} ({c.code})</option>
          ))}
        </select>
        <div className="flex gap-2">
          <input type="date" required className="input-field" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          <button type="submit" disabled={loading} className="btn-primary shrink-0">
            <PlusCircle className="h-4 w-4" /> Create
          </button>
        </div>
      </form>

      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {itineraries.length === 0 ? (
          <div className="card-editorial md:col-span-3 text-center text-sm text-warm-muted">
            You haven&apos;t created any itineraries yet. Start planning above!
          </div>
        ) : (
          itineraries.map((itn) => (
            <Link
              key={itn._id}
              href={`/itineraries/${itn._id}`}
              className="card-editorial group transition hover:-translate-y-0.5 hover:border-terracotta/40"
            >
              <div className="flex items-center justify-between text-xs">
                <span className={itn.visibility === 'public' ? 'badge-olive' : 'badge-sand'}>
                  {itn.visibility === 'public' ? <Globe className="mr-1 h-3 w-3" /> : <Lock className="mr-1 h-3 w-3" />}
                  {itn.visibility}
                </span>
                <span className="text-warm-muted">{(itn.days || []).length} day(s)</span>
              </div>
              <h3 className="mt-3 font-serif text-xl font-semibold text-espresso group-hover:text-terracotta">
                {itn.title}
              </h3>
              <p className="mt-1 text-xs text-warm-muted">
                Starts {itn.startDate} · {(itn.countries || []).join(', ')}
              </p>
              {itn.originalAuthorName && (
                <p className="mt-2 text-[11px] italic text-olive">
                  Cloned from {itn.originalAuthorName}
                </p>
              )}
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
