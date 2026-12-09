'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Plane, Building2, FileDown, CreditCard, XCircle } from 'lucide-react';
import { API_BASE, apiFetch, formatMoney } from '@/lib/api';
import { ConfirmModal } from '@/components/ConfirmModal';

export function MyBookingsClient({
  initialFlights,
  initialHotels,
}: {
  initialFlights: any;
  initialHotels: any;
}) {
  const [flights, setFlights] = useState(initialFlights);
  const [hotels, setHotels] = useState(initialHotels);
  const [section, setSection] = useState<'upcoming' | 'past' | 'cancelled'>('upcoming');
  const [cancelTarget, setCancelTarget] = useState<{ type: 'flight' | 'hotel'; id: string; ref: string } | null>(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const reload = async () => {
    const [f, h] = await Promise.all([
      apiFetch('/api/flight-bookings'),
      apiFetch('/api/hotel-bookings'),
    ]);
    setFlights(f);
    setHotels(h);
  };

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    setErr('');
    setMsg('');
    try {
      const endpoint =
        cancelTarget.type === 'flight'
          ? `/api/flight-bookings/${cancelTarget.id}/cancel?confirm=true`
          : `/api/hotel-bookings/${cancelTarget.id}/cancel?confirm=true`;
      const res = await apiFetch<any>(endpoint, { method: 'POST' });
      setMsg(res.message || 'Booking cancelled.');
      setCancelTarget(null);
      await reload();
    } catch (e: any) {
      setCancelTarget(null);
      setErr(e.message);
    }
  };

  const flightList = flights?.[section] || [];
  const hotelList = hotels?.[section] || [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-serif text-3xl font-semibold text-espresso">My Trips &amp; Bookings</h1>
      <p className="mt-1 text-sm text-warm-muted">
        Manage your flight reservations, download PDF e-tickets, and review hotel stays.
      </p>

      {err && <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{err}</div>}
      {msg && <div className="mt-4 rounded-xl bg-olive/10 p-3 text-sm text-olive-dark">{msg}</div>}

      <div className="mt-6 flex gap-2 border-b border-sand-dark pb-3">
        {(['upcoming', 'past', 'cancelled'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setSection(tab)}
            className={`rounded-lg px-4 py-2 text-sm font-medium capitalize ${
              section === tab ? 'bg-espresso text-ivory' : 'bg-sand text-espresso hover:bg-sand-dark'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-espresso">
            <Plane className="h-5 w-5 text-terracotta" /> Flight Bookings ({flightList.length})
          </h2>
          <div className="mt-4 space-y-4">
            {flightList.length === 0 ? (
              <div className="card-editorial text-sm text-warm-muted">No {section} flight bookings.</div>
            ) : (
              flightList.map((b: any) => (
                <div key={b._id} className="card-editorial space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-espresso">{b.bookingReference}</span>
                    <span className="badge-sand">{b.status}</span>
                  </div>
                  <p className="text-sm font-medium">
                    {b.outboundFlightId?.departureAirport} → {b.outboundFlightId?.arrivalAirport} · {b.cabinCategory}
                  </p>
                  <p className="text-xs text-warm-muted">
                    Total: <strong>{formatMoney(b.totalAmount, b.currency)}</strong> · {b.passengers?.length || 1} passenger(s)
                  </p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    {b.status === 'Pending Payment' && (
                      <Link href={`/checkout/flight/${b._id}`} className="btn-primary text-xs">
                        <CreditCard className="h-3.5 w-3.5" /> Complete Payment
                      </Link>
                    )}
                    {(b.status === 'Confirmed' || b.status === 'Completed') && (
                      <a
                        href={`${API_BASE}/api/flight-bookings/${b._id}/e-ticket`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-secondary text-xs"
                      >
                        <FileDown className="h-3.5 w-3.5" /> E-Ticket PDF
                      </a>
                    )}
                    {b.status === 'Confirmed' && (
                      <button
                        onClick={() => setCancelTarget({ type: 'flight', id: b._id, ref: b.bookingReference })}
                        className="btn-outline text-xs text-red-700"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div>
          <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-espresso">
            <Building2 className="h-5 w-5 text-olive" /> Hotel Reservations ({hotelList.length})
          </h2>
          <div className="mt-4 space-y-4">
            {hotelList.length === 0 ? (
              <div className="card-editorial text-sm text-warm-muted">No {section} hotel reservations.</div>
            ) : (
              hotelList.map((r: any) => (
                <div key={r._id} className="card-editorial space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-espresso">{r.bookingReference}</span>
                    <span className="badge-sand">{r.status}</span>
                  </div>
                  <p className="text-sm font-medium">{r.hotelId?.name || 'Hotel Reservation'}</p>
                  <p className="text-xs text-warm-muted">
                    {String(r.checkInDate).slice(0, 10)} → {String(r.checkOutDate).slice(0, 10)} ({r.nights} nights) ·{' '}
                    <strong>{formatMoney(r.totalAmount, r.currency)}</strong>
                  </p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    {r.status === 'Pending Payment' && (
                      <Link href={`/checkout/hotel/${r._id}`} className="btn-primary text-xs">
                        <CreditCard className="h-3.5 w-3.5" /> Complete Payment
                      </Link>
                    )}
                    {r.status === 'Confirmed' && (
                      <button
                        onClick={() => setCancelTarget({ type: 'hotel', id: r._id, ref: r.bookingReference })}
                        className="btn-outline text-xs text-red-700"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(cancelTarget)}
        title={`Cancel booking ${cancelTarget?.ref}?`}
        description="Your refund will be calculated automatically based on the provider's cancellation policy tiers."
        confirmLabel="Confirm Cancellation"
        onConfirm={confirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
