import React from 'react';
import { serverFetchPublic } from '@/lib/server-api';
import { FlightBookingClient } from './FlightBookingClient';

export const dynamic = 'force-dynamic';

export default async function FlightBookingPage({
  params,
}: {
  params: { id: string };
}) {
  const flight = await serverFetchPublic<any>(`/api/flights/${params.id}`);
  return <FlightBookingClient flight={flight} />;
}
