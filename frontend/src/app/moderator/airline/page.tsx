import React from 'react';
import { serverFetchAuth, serverFetchPublic } from '@/lib/server-api';
import { AirlineModeratorClient } from './AirlineModeratorClient';

export const dynamic = 'force-dynamic'; // Section 9: Moderator Dashboard = Dynamic SSR

export default async function AirlineModeratorPage() {
  const me = await serverFetchAuth<any>('/api/auth/me');
  const airports = (await serverFetchPublic<any[]>('/api/airports')) || [];
  let airline: any = null;
  if (me?.assignedProviderId) {
    airline = await serverFetchPublic(`/api/airlines/${me.assignedProviderId}`);
  }
  return <AirlineModeratorClient user={me} initialAirline={airline} airports={airports} />;
}
