import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ShieldAlert } from 'lucide-react';
import { serverFetchAuth, serverFetchPublic } from '@/lib/server-api';
import { AirlineModeratorClient } from './AirlineModeratorClient';

export const dynamic = 'force-dynamic'; // Section 9: Moderator Dashboard = Dynamic SSR

export default async function AirlineModeratorPage() {
  const me = await serverFetchAuth<any>('/api/auth/me');
  if (!me) {
    redirect('/login?next=/moderator/airline');
  }
  if (me.role !== 'airline_moderator' && me.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="card-editorial space-y-4">
          <ShieldAlert className="mx-auto h-12 w-12 text-terracotta" />
          <h1 className="font-serif text-3xl font-semibold text-espresso">403 — Access Denied</h1>
          <p className="text-sm text-warm-muted">
            Only Airline Moderators can access the Airline Operations panel.
          </p>
          <Link href="/" className="btn-primary inline-flex">Return Home</Link>
        </div>
      </div>
    );
  }

  const airports = (await serverFetchPublic<any[]>('/api/airports')) || [];
  let airline: any = null;
  if (me?.assignedProviderId) {
    airline = await serverFetchPublic(`/api/airlines/${me.assignedProviderId}`);
  }
  return <AirlineModeratorClient user={me} initialAirline={airline} airports={airports} />;
}
