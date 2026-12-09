import React from 'react';
import type { Metadata } from 'next';
import { serverFetchPublic } from '@/lib/server-api';
import { FlightSearchClient } from './FlightSearchClient';

export const dynamic = 'force-dynamic'; // Section 9: Flight Search = Dynamic SSR

export const metadata: Metadata = {
  title: 'Search Flights — NomadAtlas',
  description: 'Search one-way and round-trip flights across international airports with live cabin availability.',
};

export default async function FlightsSearchPage({
  searchParams,
}: {
  searchParams: Record<string, string | undefined>;
}) {
  const airports = (await serverFetchPublic<any[]>('/api/airports')) || [];

  let initialResults: any = null;
  if (searchParams.departureAirport && searchParams.arrivalAirport && searchParams.departureDate) {
    const qs = new URLSearchParams();
    Object.entries(searchParams).forEach(([k, v]) => {
      if (v) qs.set(k, v);
    });
    initialResults = await serverFetchPublic(`/api/flights/search?${qs.toString()}`);
  }

  return (
    <FlightSearchClient
      airports={airports}
      initialQuery={searchParams}
      initialResults={initialResults}
    />
  );
}
