import React from 'react';
import { redirect } from 'next/navigation';
import { serverFetchAuth, serverFetchPublic } from '@/lib/server-api';
import { ItineraryEditorClient } from './ItineraryEditorClient';

export const dynamic = 'force-dynamic'; // Section 9: Private Itinerary Detail & Editor = Dynamic SSR + Client Components

export default async function PrivateItineraryPage({
  params,
}: {
  params: { id: string };
}) {
  const me = await serverFetchAuth<any>('/api/auth/me');
  if (!me) {
    redirect(`/login?next=/itineraries/${params.id}`);
  }

  const [itinerary, cities, currencies] = await Promise.all([
    serverFetchAuth<any>(`/api/itineraries/${params.id}`),
    serverFetchPublic<any[]>('/api/reference/cities'),
    serverFetchPublic<string[]>('/api/reference/currencies'),
  ]);

  return (
    <ItineraryEditorClient
      initialItinerary={itinerary}
      cities={Array.isArray(cities) ? cities : []}
      currencies={Array.isArray(currencies) ? currencies : ['USD', 'EUR', 'EGP', 'GBP']}
    />
  );
}
