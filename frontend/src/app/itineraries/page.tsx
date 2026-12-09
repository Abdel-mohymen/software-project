import React from 'react';
import { redirect } from 'next/navigation';
import { serverFetchAuth, serverFetchPublic } from '@/lib/server-api';
import { MyItinerariesClient } from './MyItinerariesClient';

export const dynamic = 'force-dynamic'; // Section 9: Private Itineraries = Dynamic SSR

export default async function MyItinerariesPage() {
  const me = await serverFetchAuth<any>('/api/auth/me');
  if (!me) {
    redirect('/login?next=/itineraries');
  }

  const [itineraries, countries] = await Promise.all([
    serverFetchAuth<any[]>('/api/itineraries'),
    serverFetchPublic<any[]>('/api/reference/countries'),
  ]);

  return (
    <MyItinerariesClient
      initialItineraries={Array.isArray(itineraries) ? itineraries : []}
      countries={Array.isArray(countries) ? countries : []}
    />
  );
}
