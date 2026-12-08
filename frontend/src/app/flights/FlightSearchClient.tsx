'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Plane, ArrowRight, Clock, SlidersHorizontal } from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';

interface Props {
  airports: any[];
  initialQuery: Record<string, string | undefined>;
  initialResults: any;
}

export function FlightSearchClient({ airports, initialQuery, initialResults }: Props) {
  const [form, setForm] = useState({
    departureAirport: initialQuery.departureAirport || 'CAI',
    arrivalAirport: initialQuery.arrivalAirport || 'CDG',
    departureDate: initialQuery.departureDate || '2026-12-20',
    returnDate: initialQuery.returnDate || '',
    adults: Number(initialQuery.adults || 1),
    children: Number(initialQuery.children || 0),
    infants: Number(initialQuery.infants || 0),
    cabinClass: initialQuery.cabinClass || '',
    minPrice: initialQuery.minPrice || '',
    maxPrice: initialQuery.maxPrice || '',
    sortBy: initialQuery.sortBy || 'price',
    sortOrder: initialQuery.sortOrder || 'asc',
  });

  const [results, setResults] = useState<any>(initialResults);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        departureAirport: form.departureAirport,
        arrivalAirport: form.arrivalAirport,
        departureDate: form.departureDate,
        adults: String(form.adults),
        children: String(form.children),
        infants: String(form.infants),
        sortBy: form.sortBy,
        sortOrder: form.sortOrder,
      });
      if (form.returnDate) qs.set('returnDate', form.returnDate);
      if (form.cabinClass) qs.set('cabinClass', form.cabinClass);
      if (form.minPrice) qs.set('minPrice', form.minPrice);
      if (form.maxPrice) qs.set('maxPrice', form.maxPrice);

      const data = await apiFetch(`/api/flights/search?${qs.toString()}`);
      setResults(data);
    } catch (err: any) {
      setError(err.message || 'Failed to search flights.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <span className="badge-terracotta">Live Cabin Inventory</span>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-espresso sm:text-4xl">
          Search Flights
        </h1>
        <p className="mt-1 text-sm text-warm-muted">
          Departure and arrival times are displayed in each airport&apos;s local IANA time zone (GEN-06).
        </p>
      </div>

      <form onSubmit={handleSearch} className="mt-6 card-editorial space-y-4">
        <div className="grid gap-4 md:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-warm-muted">From</label>
            <select
              className="input-field"
              value={form.departureAirport}
              onChange={(e) => setForm({ ...form, departureAirport: e.target.value })}
            >
              {airports.map((a) => (
                <option key={a.iata_code} value={a.iata_code}>
                  {a.iata_code} — {a.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-warm-muted">To</label>
            <select
              className="input-field"
              value={form.arrivalAirport}
              onChange={(e) => setForm({ ...form, arrivalAirport: e.target.value })}
            >
              {airports.map((a) => (
                <option key={a.iata_code} value={a.iata_code}>
                  {a.iata_code} — {a.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-warm-muted">Departure Date</label>
            <input
              type="date"
              required
              className="input-field"
              value={form.departureDate}
              onChange={(e) => setForm({ ...form, departureDate: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-warm-muted">Return Date (Optional)</label>
            <input
              type="date"
              className="input-field"
              value={form.returnDate}
              onChange={(e) => setForm({ ...form, returnDate: e.target.value })}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-warm-muted">Adults (12+)</label>
            <input type="number" min={1} className="input-field" value={form.adults} onChange={(e) => setForm({ ...form, adults: Number(e.target.value) })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-warm-muted">Children (2-11)</label>
            <input type="number" min={0} className="input-field" value={form.children} onChange={(e) => setForm({ ...form, children: Number(e.target.value) })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-warm-muted">Infants (&lt;2)</label>
            <input type="number" min={0} className="input-field" value={form.infants} onChange={(e) => setForm({ ...form, infants: Number(e.target.value) })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-warm-muted">Cabin</label>
            <select className="input-field" value={form.cabinClass} onChange={(e) => setForm({ ...form, cabinClass: e.target.value })}>
              <option value="">All Cabins</option>
              <option value="Economy">Economy</option>
              <option value="Premium Economy">Premium Economy</option>
              <option value="Business">Business</option>
              <option value="First">First</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-warm-muted">Max Price ($)</label>
            <input type="number" min={0} className="input-field" placeholder="Any" value={form.maxPrice} onChange={(e) => setForm({ ...form, maxPrice: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-warm-muted">Sort By</label>
            <select className="input-field" value={form.sortBy} onChange={(e) => setForm({ ...form, sortBy: e.target.value })}>
              <option value="price">Lowest Price</option>
              <option value="duration">Shortest Duration</option>
              <option value="departureTime">Departure Time</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={loading} className="btn-primary">
            <SlidersHorizontal className="h-4 w-4" />
            {loading ? 'Searching...' : 'Search Flights'}
          </button>
        </div>
      </form>

      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {results && (
        <div className="mt-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-espresso">
              Outbound Flights ({results.outbound?.length || 0})
            </h2>
            <span className="badge-sand">
              {results.tripType} · {results.passengers?.seatsRequired} seat(s) required
            </span>
          </div>

          {!results.outbound || results.outbound.length === 0 ? (
            <div className="card-editorial text-center text-sm text-warm-muted">
              No flights found matching your route, date, and cabin criteria.
            </div>
          ) : (
            <div className="space-y-4">
              {results.outbound.map((f: any) => (
                <div key={f._id} className="card-editorial flex flex-wrap items-center justify-between gap-6">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="badge-olive">{f.airline?.name || 'Airline'}</span>
                      <span className="font-mono text-xs font-semibold text-warm-muted">{f.flightNumber}</span>
                    </div>
                    <div className="flex items-center gap-3 pt-1 font-serif text-xl font-semibold text-espresso">
                      <span>{f.departureAirport}</span>
                      <ArrowRight className="h-4 w-4 text-terracotta" />
                      <span>{f.arrivalAirport}</span>
                    </div>
                    <p className="flex items-center gap-2 text-xs text-warm-muted">
                      <Clock className="h-3.5 w-3.5" />
                      Departs {f.departureTimeLocal} ({f.departureTimeZone}) · Arrives {f.arrivalTimeLocal} ({f.arrivalTimeZone}) · {Math.floor(f.durationMinutes / 60)}h {f.durationMinutes % 60}m
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <div className="text-right">
                      <div className="text-xs uppercase text-warm-muted">From</div>
                      <div className="font-serif text-2xl font-semibold text-terracotta">
                        {formatMoney(f.lowestMatchingPrice, 'USD')}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Link href={`/flights/${f._id}`} className="btn-outline">
                        Details
                      </Link>
                      <Link href={`/flights/${f._id}/book`} className="btn-primary">
                        <Plane className="h-4 w-4" /> Book
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
