import React from 'react';
import { redirect } from 'next/navigation';
import { serverFetchAuth } from '@/lib/server-api';
import { MyBookingsClient } from './MyBookingsClient';

export const dynamic = 'force-dynamic'; // Section 9: User Booking Pages = Dynamic SSR

export default async function MyBookingsPage() {
  const me = await serverFetchAuth<any>('/api/auth/me');
  if (!me) {
    redirect('/login?next=/bookings');
  }

  const [flightData, hotelData] = await Promise.all([
    serverFetchAuth<any>('/api/flight-bookings'),
    serverFetchAuth<any>('/api/hotel-bookings'),
  ]);

  return (
    <MyBookingsClient
      initialFlights={flightData || { upcoming: [], past: [], cancelled: [] }}
      initialHotels={hotelData || { upcoming: [], past: [], cancelled: [] }}
    />
  );
}
