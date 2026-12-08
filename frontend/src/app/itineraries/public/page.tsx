import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { serverFetchPublic } from '@/lib/server-api';

export const dynamic = 'force-dynamic'; // Section 9: Public Itinerary Search = Dynamic SSR

export const metadata: Metadata = {
  title: 'Explore Public Itineraries — NomadAtlas',
  description: 'Search and clone community-shared day-by-day travel itineraries.',
};

export default async function PublicItinerariesPage({
  searchParams,
}: {
  searchParams: { keyword?: string; country?: string };
}) {
  const qs = new URLSearchParams();
  if (searchParams.keyword) qs.set('keyword', searchParams.keyword);
  if (searchParams.country) qs.set('country', searchParams.country);
  const res = await serverFetchPublic<{ data: any[] }>(
    `/api/itineraries/public/search?${qs.toString()}`,
  );
  const list = res?.data || [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <span className="badge-olive">Community Itineraries</span>
      <h1 className="mt-2 font-serif text-3xl font-semibold text-espresso">
        Public Travel Plans
      </h1>

      <form method="GET" className="mt-6 flex flex-wrap gap-3">
        <input
          name="keyword"
          defaultValue={searchParams.keyword || ''}
          className="input-field max-w-md"
          placeholder="Search by title, city, or country..."
        />
        <button type="submit" className="btn-primary">Search</button>
      </form>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {list.length === 0 ? (
          <div className="card-editorial md:col-span-3 text-center text-sm text-warm-muted">
            No public itineraries matched your search.
          </div>
        ) : (
          list.map((itn: any) => (
            <Link
              key={itn._id}
              href={`/itineraries/public/${itn._id}`}
              className="card-editorial group transition hover:-translate-y-0.5 hover:border-olive/40"
            >
              <div className="flex justify-between text-xs text-warm-muted">
                <span className="badge-sand">{(itn.days || []).length} Days</span>
                <span>{(itn.countries || []).join(', ')}</span>
              </div>
              <h2 className="mt-3 font-serif text-xl font-semibold text-espresso group-hover:text-terracotta">
                {itn.title}
              </h2>
              <p className="mt-2 text-xs text-warm-muted">
                By {itn.ownerId?.name || 'Traveler'} · Starts {itn.startDate}
              </p>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
