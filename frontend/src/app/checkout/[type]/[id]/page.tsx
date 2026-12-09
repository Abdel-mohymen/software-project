import React from 'react';
import { redirect } from 'next/navigation';
import { serverFetchAuth } from '@/lib/server-api';
import { CheckoutClient } from './CheckoutClient';

export const dynamic = 'force-dynamic'; // Section 9: User Booking / Checkout = Dynamic SSR

export default async function CheckoutPage({
  params,
}: {
  params: { type: 'flight' | 'hotel'; id: string };
}) {
  const me = await serverFetchAuth<any>('/api/auth/me');
  if (!me) {
    redirect(`/login?next=/checkout/${params.type}/${params.id}`);
  }

  const bookingEndpoint =
    params.type === 'flight'
      ? `/api/flight-bookings/${params.id}`
      : `/api/hotel-bookings/${params.id}`;

  const [booking, policyInfo] = await Promise.all([
    serverFetchAuth<any>(bookingEndpoint),
    serverFetchAuth<any>(`/api/bookings/${params.type}/${params.id}/policies`),
  ]);

  return (
    <CheckoutClient
      bookingType={params.type}
      bookingId={params.id}
      initialBooking={booking}
      initialPolicies={policyInfo}
    />
  );
}
