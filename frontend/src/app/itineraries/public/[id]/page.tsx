import React from 'react';
import type { Metadata } from 'next';
import { serverFetchPublic } from '@/lib/server-api';
import { formatMoney } from '@/lib/api';
import { CloneItineraryButton } from './CloneItineraryButton';

export const revalidate = 60; // Section 9: Public Itinerary Detail = ISR / Static Rendering

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const itn = await serverFetchPublic<any>(`/api/itineraries/public/${params.id}`, 60);
  return {
    title: itn ? `${itn.title} — NomadAtlas Itinerary` : 'Public Itinerary — NomadAtlas',
    description: itn ? `Explore ${(itn.days || []).length}-day itinerary across ${(itn.countries || []).join(', ')}.` : 'Public travel itinerary.',
  };
}

export default async function PublicItineraryDetailPage({ params }: { params: { id: string } }) {
  const itn = await serverFetchPublic<any>(`/api/itineraries/public/${params.id}`, 60);

  if (!itn) {
    return <div className="mx-auto max-w-2xl px-4 py-16 text-center text-warm-muted">Public itinerary not found.</div>;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="card-editorial">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="badge-olive">Public Itinerary · ISR</span>
            <h1 className="mt-2 font-serif text-3xl font-semibold text-espresso">{itn.title}</h1>
            <p className="mt-1 text-sm text-warm-muted">
              {(itn.countries || []).join(', ')} · Starts {itn.startDate} · Est. Budget:{' '}
              <strong>{formatMoney(itn.budgetSummary?.grandTotal || 0, itn.budgetSummary?.displayCurrency || 'USD')}</strong>
            </p>
          </div>
          <CloneItineraryButton itineraryId={itn._id} />
        </div>

        <div className="mt-8 space-y-4">
          {(itn.days || []).map((day: any) => (
            <div key={day._id} className="rounded-xl border border-sand-dark bg-ivory p-4">
              <span className="badge-terracotta">Day {day.dayNumber} · {day.date}</span>
              <h2 className="mt-1 font-serif text-lg font-semibold uppercase text-espresso">{day.city_id}</h2>
              {day.notes && <p className="mt-1 text-sm text-warm-muted">{day.notes}</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
