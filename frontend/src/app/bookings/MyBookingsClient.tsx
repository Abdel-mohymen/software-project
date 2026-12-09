'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Plane, Building2, FileDown, CreditCard, XCircle, Star, Armchair, ArrowLeftRight } from 'lucide-react';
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
  const [reviewBookingId, setReviewBookingId] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [seatBookingId, setSeatBookingId] = useState<string | null>(null);
  const [seatNumber, setSeatNumber] = useState('12A');
  const [seatPassengerIdx, setSeatPassengerIdx] = useState(0);
  const [changeBookingId, setChangeBookingId] = useState<string | null>(null);
  const [newFlightId, setNewFlightId] = useState('');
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

  const submitSeat = async (e: React.FormEvent, bookingId: string) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      await apiFetch(`/api/flight-bookings/${bookingId}/seat`, {
        method: 'PATCH',
        body: JSON.stringify({ passengerIndex: Number(seatPassengerIdx), seatNumber: seatNumber.trim().toUpperCase() }),
      });
      setMsg(`Seat ${seatNumber.trim().toUpperCase()} assigned (FLT-28)!`);
      setSeatBookingId(null);
      await reload();
    } catch (ex: any) {
      setErr(ex.message);
    }
  };

  const submitChangeFlight = async (e: React.FormEvent, bookingId: string) => {
    e.preventDefault();
    if (!newFlightId.trim()) return;
    setErr('');
    setMsg('');
    try {
      await apiFetch(`/api/flight-bookings/${bookingId}/change-flight`, {
        method: 'PATCH',
        body: JSON.stringify({ newOutboundFlightId: newFlightId.trim() }),
      });
      setMsg('Flight changed successfully (FLT-27)!');
      setChangeBookingId(null);
      setNewFlightId('');
      await reload();
    } catch (ex: any) {
      setErr(ex.message);
    }
  };

  const submitReview = async (e: React.FormEvent, bookingId: string) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      await apiFetch(`/api/hotel-bookings/${bookingId}/review`, {
        method: 'POST',
        body: JSON.stringify({ rating: Number(reviewRating), comment: reviewComment }),
      });
      setMsg('Hotel review submitted and rating updated (HTL-23)!');
      setReviewBookingId(null);
      setReviewComment('');
      setReviewRating(5);
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const flightList = flights?.[section] || [];
  const hotelList = hotels?.[section] || [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-serif text-3xl font-semibold text-espresso">My Trips &amp; Bookings</h1>
      <p className="mt-1 text-sm text-warm-muted">
        Manage your flight reservations, download PDF e-tickets, and review completed hotel stays.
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
                    {b.outboundFlightId?.departureAirport} → {b.outboundFlightId?.arrivalAirport}
                    {b.returnFlightId ? ` (Round-trip)` : ''} · {b.cabinCategory}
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
                      <>
                        <button
                          onClick={() => { setSeatBookingId(seatBookingId === b._id ? null : b._id); setSeatPassengerIdx(0); }}
                          className="btn-outline text-xs"
                        >
                          <Armchair className="h-3.5 w-3.5" /> Seat
                        </button>
                        <button
                          onClick={() => setChangeBookingId(changeBookingId === b._id ? null : b._id)}
                          className="btn-outline text-xs"
                        >
                          <ArrowLeftRight className="h-3.5 w-3.5" /> Change Flight
                        </button>
                        <button
                          onClick={() => setCancelTarget({ type: 'flight', id: b._id, ref: b.bookingReference })}
                          className="btn-outline text-xs text-red-700"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Cancel
                        </button>
                      </>
                    )}
                  </div>
                  {seatBookingId === b._id && (
                    <form onSubmit={(e) => submitSeat(e, b._id)} className="mt-2 flex flex-wrap items-center gap-2 rounded-xl bg-sand/60 p-2.5">
                      <select
                        className="input-field max-w-[200px] py-1 text-xs"
                        value={seatPassengerIdx}
                        onChange={(e) => setSeatPassengerIdx(Number(e.target.value))}
                      >
                        {(b.passengers || [{ fullName: 'Passenger 1' }]).map((p: any, idx: number) => (
                          <option key={idx} value={idx}>
                            #{idx + 1} {p.fullName || `Passenger ${idx + 1}`}{p.seatNumber ? ` (${p.seatNumber})` : ''}
                          </option>
                        ))}
                      </select>
                      <input
                        required
                        className="input-field max-w-[110px] py-1 text-xs uppercase"
                        placeholder="e.g. 12A"
                        value={seatNumber}
                        onChange={(e) => setSeatNumber(e.target.value)}
                      />
                      <button type="submit" className="btn-primary text-xs">Save Seat</button>
                    </form>
                  )}
                  {changeBookingId === b._id && (
                    <form onSubmit={(e) => submitChangeFlight(e, b._id)} className="mt-2 flex items-center gap-2 rounded-xl bg-sand/60 p-2.5">
                      <input
                        required
                        className="input-field py-1 text-xs"
                        placeholder="New same-route Flight ObjectId"
                        value={newFlightId}
                        onChange={(e) => setNewFlightId(e.target.value)}
                      />
                      <button type="submit" className="btn-secondary text-xs shrink-0">Confirm Change</button>
                    </form>
                  )}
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
                    {r.status === 'Completed' && (
                      <button
                        onClick={() => setReviewBookingId(reviewBookingId === r._id ? null : r._id)}
                        className="btn-secondary text-xs"
                      >
                        <Star className="h-3.5 w-3.5" /> Leave Review
                      </button>
                    )}
                  </div>

                  {reviewBookingId === r._id && (
                    <form onSubmit={(e) => submitReview(e, r._id)} className="mt-3 space-y-2 rounded-xl bg-sand/60 p-3">
                      <div className="flex items-center gap-2 text-xs">
                        <label className="font-semibold text-espresso">Rating (1–5):</label>
                        <select
                          className="input-field w-24 py-1 text-xs"
                          value={reviewRating}
                          onChange={(e) => setReviewRating(Number(e.target.value))}
                        >
                          {[5, 4, 3, 2, 1].map((n) => (
                            <option key={n} value={n}>{n} ★</option>
                          ))}
                        </select>
                      </div>
                      <textarea
                        required
                        rows={3}
                        className="input-field text-xs"
                        placeholder="Share your experience about the rooms, location, and service..."
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                      />
                      <button type="submit" className="btn-primary text-xs">
                        Submit Review
                      </button>
                    </form>
                  )}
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
