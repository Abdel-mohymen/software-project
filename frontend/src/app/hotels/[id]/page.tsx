import React from 'react';
import { serverFetchPublic } from '@/lib/server-api';
import { HotelDetailClient } from './HotelDetailClient';

export const dynamic = 'force-dynamic';

export default async function HotelDetailPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { checkInDate?: string; checkOutDate?: string };
}) {
  const qs =
    searchParams.checkInDate && searchParams.checkOutDate
      ? `?checkInDate=${searchParams.checkInDate}&checkOutDate=${searchParams.checkOutDate}`
      : '';
  const hotel = await serverFetchPublic<any>(`/api/hotels/${params.id}${qs}`);

  return (
    <HotelDetailClient
      hotel={hotel}
      initialCheckIn={searchParams.checkInDate || '2026-12-20'}
      initialCheckOut={searchParams.checkOutDate || '2026-12-23'}
    />
  );
}
