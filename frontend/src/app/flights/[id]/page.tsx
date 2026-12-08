import React from 'react';
import Link from 'next/link';
import { ArrowRight, Plane, Luggage, ShieldAlert } from 'lucide-react';
import { serverFetchPublic } from '@/lib/server-api';
import { formatMoney } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default async function FlightDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const flight = await serverFetchPublic<any>(`/api/flights/${params.id}`);

  if (!flight) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-serif text-2xl font-semibold">Flight not found</h1>
        <Link href="/flights" className="btn-primary mt-4">Back to Flight Search</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="card-editorial">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="badge-olive">{flight.airline?.name} ({flight.airline?.code})</span>
            <h1 className="mt-2 flex items-center gap-3 font-serif text-3xl font-semibold text-espresso">
              <span>{flight.departureAirport}</span>
              <ArrowRight className="h-6 w-6 text-terracotta" />
              <span>{flight.arrivalAirport}</span>
              <span className="font-mono text-lg text-warm-muted">· {flight.flightNumber}</span>
            </h1>
            <p className="mt-2 text-sm text-warm-muted">
              Departure: <strong>{flight.departureTimeLocal}</strong> ({flight.departureTimeZone})
              <br />
              Arrival: <strong>{flight.arrivalTimeLocal}</strong> ({flight.arrivalTimeZone})
            </p>
          </div>
          <Link href={`/flights/${flight._id}/book`} className="btn-primary">
            <Plane className="h-4 w-4" /> Proceed to Booking
          </Link>
        </div>

        <h2 className="mt-8 font-serif text-xl font-semibold">Available Cabins</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {(flight.cabins || []).map((c: any) => (
            <div key={c._id || c.category} className="rounded-xl border border-sand-dark bg-ivory p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-lg font-semibold text-espresso">{c.category}</h3>
                <span className="font-serif text-xl font-semibold text-terracotta">
                  {formatMoney(c.price, 'USD')}
                </span>
              </div>
              <p className="mt-2 text-xs text-warm-muted">
                {c.seatsRemaining} seats remaining · Free baggage: {c.freeBaggageCount} bag(s) up to {c.maxBagWeightKg} kg
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl bg-sand/60 p-4">
            <h3 className="flex items-center gap-2 font-serif text-base font-semibold">
              <Luggage className="h-4 w-4 text-olive" /> Extra Baggage Policy (FLT-08)
            </h3>
            <p className="mt-2 text-sm text-warm-muted">
              Extra bag price: <strong>{formatMoney(flight.airline?.baggagePolicy?.extraBagPrice || 0)}</strong> ·
              Max {flight.airline?.baggagePolicy?.maxExtraBagsPerPassenger ?? 0} extra bag(s) per passenger.
            </p>
          </div>
          <div className="rounded-xl bg-sand/60 p-4">
            <h3 className="flex items-center gap-2 font-serif text-base font-semibold">
              <ShieldAlert className="h-4 w-4 text-terracotta" /> Cancellation Policy (FLT-09)
            </h3>
            <ul className="mt-2 space-y-1 text-xs text-warm-muted">
              {(flight.airline?.cancellationTiers || []).map((t: any, i: number) => (
                <li key={i}>
                  {t.daysBeforeDeparture}+ days before departure: <strong>{t.refundPercentage}% refund</strong>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
