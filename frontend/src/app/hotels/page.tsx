import React from 'react';
import type { Metadata } from 'next';
import { serverFetchPublic } from '@/lib/server-api';
import { HotelSearchClient } from './HotelSearchClient';

export const dynamic = 'force-dynamic'; // Section 9: Hotel Search = Dynamic SSR

export const metadata: Metadata = {
  title: 'Search Boutique Hotels — NomadAtlas',
  description: 'Search hotels by city, dates, guests, and rooms with concurrency-safe multi-room holds.',
};

export default async function HotelsSearchPage({
  searchParams,
}: {
  searchParams: Record<string, string | undefined>;
}) {
  const cities = (await serverFetchPublic<any[]>('/api/reference/cities')) || [];

  let initialResults: any = null;
  if (searchParams.checkInDate && searchParams.checkOutDate) {
    const qs = new URLSearchParams();
    Object.entries(searchParams).forEach(([k, v]) => {
      if (v) qs.set(k, v);
    });
    if (!qs.get('guests')) qs.set('guests', '2');
    initialResults = await serverFetchPublic(`/api/hotels/search?${qs.toString()}`);
  }

  return (
    <HotelSearchClient
      cities={cities}
      initialQuery={searchParams}
      initialResults={initialResults}
    />
  );
}
