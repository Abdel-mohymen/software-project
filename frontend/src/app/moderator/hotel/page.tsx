import React from 'react';
import { serverFetchAuth, serverFetchPublic } from '@/lib/server-api';
import { HotelModeratorClient } from './HotelModeratorClient';

export const dynamic = 'force-dynamic'; // Section 9: Moderator Dashboard = Dynamic SSR

export default async function HotelModeratorPage() {
  const me = await serverFetchAuth<any>('/api/auth/me');
  let hotel: any = null;
  let reservations: any[] = [];
  if (me?.assignedProviderId) {
    hotel = await serverFetchPublic(`/api/hotels/${me.assignedProviderId}`);
    reservations = (await serverFetchAuth<any[]>(`/api/hotels/${me.assignedProviderId}/reservations`)) || [];
  }
  return <HotelModeratorClient user={me} initialHotel={hotel} initialReservations={reservations} />;
}
