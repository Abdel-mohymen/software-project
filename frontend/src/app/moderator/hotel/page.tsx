import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ShieldAlert } from 'lucide-react';
import { serverFetchAuth, serverFetchPublic } from '@/lib/server-api';
import { HotelModeratorClient } from './HotelModeratorClient';

export const dynamic = 'force-dynamic'; // Section 9: Moderator Dashboard = Dynamic SSR

export default async function HotelModeratorPage() {
  const me = await serverFetchAuth<any>('/api/auth/me');
  if (!me) {
    redirect('/login?next=/moderator/hotel');
  }
  if (me.role !== 'hotel_moderator' && me.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="card-editorial space-y-4">
          <ShieldAlert className="mx-auto h-12 w-12 text-terracotta" />
          <h1 className="font-serif text-3xl font-semibold text-espresso">403 — Access Denied</h1>
          <p className="text-sm text-warm-muted">
            Only Hotel Moderators can access the Hotel Management panel.
          </p>
          <Link href="/" className="btn-primary inline-flex">Return Home</Link>
        </div>
      </div>
    );
  }

  let hotel: any = null;
  let reservations: any[] = [];
  if (me?.assignedProviderId) {
    hotel = await serverFetchPublic(`/api/hotels/${me.assignedProviderId}`);
    reservations = (await serverFetchAuth<any[]>(`/api/hotels/${me.assignedProviderId}/reservations`)) || [];
  }
  return <HotelModeratorClient user={me} initialHotel={hotel} initialReservations={reservations} />;
}
