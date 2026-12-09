'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Building2, Star, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';

const PAGE_SIZE = 6;

export function HotelSearchClient({
  cities,
  initialQuery,
  initialResults,
}: {
  cities: any[];
  initialQuery: Record<string, string | undefined>;
  initialResults: any;
}) {
  const [form, setForm] = useState({
    city: initialQuery.city || 'cairo',
    checkInDate: initialQuery.checkInDate || '2026-12-20',
    checkOutDate: initialQuery.checkOutDate || '2026-12-23',
    guests: Number(initialQuery.guests || 2),
    rooms: Number(initialQuery.rooms || 1),
    minRating: initialQuery.minRating || '',
    maxPrice: initialQuery.maxPrice || '',
    sortBy: initialQuery.sortBy || 'price',
  });
  const [results, setResults] = useState<any>(initialResults);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setPage(1);
    try {
      const qs = new URLSearchParams({
        checkInDate: form.checkInDate,
        checkOutDate: form.checkOutDate,
        guests: String(form.guests),
        rooms: String(form.rooms),
        sortBy: form.sortBy,
      });
      if (form.city) qs.set('city', form.city);
      if (form.minRating) qs.set('minRating', form.minRating);
      if (form.maxPrice) qs.set('maxPrice', form.maxPrice);

      const data = await apiFetch(`/api/hotels/search?${qs.toString()}`);
      setResults(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const allHotels: any[] = results?.results || [];
  const totalPages = Math.max(1, Math.ceil(allHotels.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedHotels = allHotels.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <span className="badge-olive">Individually Bookable Rooms</span>
      <h1 className="mt-2 font-serif text-3xl font-semibold text-espresso sm:text-4xl">
        Search Hotels &amp; Stays
      </h1>

      <form onSubmit={handleSearch} className="mt-6 card-editorial space-y-4">
        <div className="grid gap-4 md:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-warm-muted">Destination City</label>
            <select className="input-field" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}>
              <option value="">All Cities</option>
              {cities.map((c) => (
                <option key={c.city_id} value={c.city_id}>{c.name} ({c.country_code})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-warm-muted">Check-in</label>
            <input type="date" required className="input-field" value={form.checkInDate} onChange={(e) => setForm({ ...form, checkInDate: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-warm-muted">Check-out</label>
            <input type="date" required className="input-field" value={form.checkOutDate} onChange={(e) => setForm({ ...form, checkOutDate: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-warm-muted">Guests</label>
              <input type="number" min={1} className="input-field" value={form.guests} onChange={(e) => setForm({ ...form, guests: Number(e.target.value) })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-warm-muted">Rooms</label>
              <input type="number" min={1} className="input-field" value={form.rooms} onChange={(e) => setForm({ ...form, rooms: Number(e.target.value) })} />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-wrap gap-3">
            <input type="number" min={0} placeholder="Max $/night" className="input-field w-36" value={form.maxPrice} onChange={(e) => setForm({ ...form, maxPrice: e.target.value })} />
            <input type="number" min={1} max={5} step="0.5" placeholder="Min Rating" className="input-field w-32" value={form.minRating} onChange={(e) => setForm({ ...form, minRating: e.target.value })} />
            <select className="input-field w-40" value={form.sortBy} onChange={(e) => setForm({ ...form, sortBy: e.target.value })}>
              <option value="price">Sort: Lowest Price</option>
              <option value="rating">Sort: Highest Rating</option>
            </select>
          </div>
          <button type="submit" disabled={loading} className="btn-secondary">
            <Search className="h-4 w-4" />
            {loading ? 'Searching...' : 'Find Stays'}
          </button>
        </div>
      </form>

      {error && <div className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</div>}

      {results && (
        <div className="mt-8 space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-espresso">
            Available Hotels ({allHotels.length}) · {results.nights} night(s)
          </h2>
          {paginatedHotels.length === 0 ? (
            <div className="card-editorial text-center text-sm text-warm-muted">
              No hotels available for these dates and occupancy.
            </div>
          ) : (
            <>
              <div className="grid gap-6 md:grid-cols-2">
                {paginatedHotels.map((h: any) => (
                  <div key={h._id} className="card-editorial flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="badge-sand uppercase">{h.city_id} · {h.starClass}★</span>
                        <span className="flex items-center gap-1 text-xs font-semibold text-ochre">
                          <Star className="h-3.5 w-3.5 fill-ochre" />
                          {h.ratingsCount > 0 ? `${h.averageRating} (${h.ratingsCount})` : 'New'}
                        </span>
                      </div>
                      <h3 className="mt-3 font-serif text-2xl font-semibold text-espresso">{h.name}</h3>
                      <p className="mt-1 text-xs text-warm-muted">{h.address}</p>
                      <p className="mt-2 text-xs text-olive">
                        {h.availableRoomsCount} room(s) free for your stay
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-sand pt-4">
                      <div>
                        <div className="text-xs text-warm-muted">From</div>
                        <div className="font-serif text-2xl font-semibold text-terracotta">
                          {formatMoney(h.cheapestQualifyingRoomPricePerNight)}
                          <span className="text-xs font-sans font-normal text-warm-muted"> / night</span>
                        </div>
                      </div>
                      <Link
                        href={`/hotels/${h._id}?checkInDate=${form.checkInDate}&checkOutDate=${form.checkOutDate}`}
                        className="btn-primary"
                      >
                        <Building2 className="h-4 w-4" /> Select Rooms
                      </Link>
                    </div>
                  </div>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="btn-outline text-xs disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" /> Previous
                  </button>
                  <span className="text-xs font-medium text-warm-muted">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="btn-outline text-xs disabled:opacity-40"
                  >
                    Next <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
