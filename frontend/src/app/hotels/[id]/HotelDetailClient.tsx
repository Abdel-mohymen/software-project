'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Star, Heart, Lock, CheckCircle2 } from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';

export function HotelDetailClient({
  hotel,
  initialCheckIn,
  initialCheckOut,
}: {
  hotel: any;
  initialCheckIn: string;
  initialCheckOut: string;
}) {
  const router = useRouter();
  const [checkInDate, setCheckInDate] = useState(initialCheckIn);
  const [checkOutDate, setCheckOutDate] = useState(initialCheckOut);
  const [rooms, setRooms] = useState<any[]>(hotel?.availableRooms || []);
  const [reviews, setReviews] = useState<any[]>(hotel?.recentReviews || []);
  const [eligibleBookings, setEligibleBookings] = useState<any[]>([]);
  const [selectedBookingId, setSelectedBookingId] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [selected, setSelected] = useState<Record<string, { adults: number; children: number }>>({});
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!hotel?._id) return;
    apiFetch<any>('/api/hotel-bookings')
      .then((data) => {
        const past = (data?.past || []).filter(
          (b: any) =>
            b.status === 'Completed' &&
            (b.hotelId?._id === hotel._id || b.hotelId === hotel._id),
        );
        setEligibleBookings(past);
        if (past.length > 0) setSelectedBookingId(past[0]._id);
      })
      .catch(() => {
        // Guest user (not signed in)
      });
  }, [hotel?._id]);

  if (!hotel) {
    return <div className="mx-auto max-w-3xl px-4 py-16 text-center text-warm-muted">Hotel not found.</div>;
  }

  const refreshAvailability = async () => {
    setErr('');
    try {
      const data = await apiFetch<any>(
        `/api/hotels/${hotel._id}/rooms/available?checkInDate=${checkInDate}&checkOutDate=${checkOutDate}`,
      );
      setRooms(data.availableRooms || []);
      setSelected({});
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const toggleRoom = (roomId: string) => {
    setSelected((prev) => {
      if (prev[roomId]) {
        const copy = { ...prev };
        delete copy[roomId];
        return copy;
      }
      return { ...prev, [roomId]: { adults: 1, children: 0 } };
    });
  };

  const handleBook = async () => {
    const roomEntries = Object.entries(selected).map(([roomId, counts]) => ({
      roomId,
      adults: Number(counts.adults),
      children: Number(counts.children),
    }));
    if (roomEntries.length === 0) {
      setErr('Please select at least one room.');
      return;
    }
    setErr('');
    setLoading(true);
    try {
      const res = await apiFetch<{ reservation: any }>('/api/hotel-bookings', {
        method: 'POST',
        body: JSON.stringify({
          hotelId: hotel._id,
          checkInDate,
          checkOutDate,
          rooms: roomEntries,
        }),
      });
      router.push(`/checkout/hotel/${res.reservation._id}`);
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  const saveFavourite = async () => {
    try {
      await apiFetch('/api/users/me/favourites', {
        method: 'POST',
        body: JSON.stringify({ targetType: 'hotel', targetId: hotel._id }),
      });
      setMsg('Saved hotel to your favourites (BON-02)!');
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookingId) return;
    setErr('');
    setMsg('');
    try {
      const created = await apiFetch<any>(`/api/hotel-bookings/${selectedBookingId}/review`, {
        method: 'POST',
        body: JSON.stringify({ rating: Number(rating), comment }),
      });
      setReviews((prev) => [created.review || created, ...prev]);
      setComment('');
      setRating(5);
      setMsg('Thank you! Your review has been published (HTL-23).');
    } catch (e: any) {
      setErr(e.message);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="card-editorial">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="badge-olive uppercase">{hotel.city_id} · {hotel.starClass}★</span>
            <h1 className="mt-2 font-serif text-3xl font-semibold text-espresso">{hotel.name}</h1>
            <p className="mt-1 text-sm text-warm-muted">{hotel.address}</p>
            <p className="mt-2 text-xs text-warm-muted">
              Check-in: <strong>{hotel.checkInTime}</strong> · Check-out: <strong>{hotel.checkOutTime}</strong>
            </p>
          </div>
          <button onClick={saveFavourite} className="btn-outline">
            <Heart className="h-4 w-4 text-terracotta" /> Save Favourite
          </button>
        </div>

        {err && <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{err}</div>}
        {msg && <div className="mt-4 rounded-xl bg-olive/10 p-3 text-sm text-olive-dark">{msg}</div>}

        <div className="mt-6 flex flex-wrap items-end gap-3 rounded-xl bg-sand/60 p-4">
          <div>
            <label className="text-xs font-semibold uppercase text-warm-muted">Check-in</label>
            <input type="date" className="input-field" value={checkInDate} onChange={(e) => setCheckInDate(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase text-warm-muted">Check-out</label>
            <input type="date" className="input-field" value={checkOutDate} onChange={(e) => setCheckOutDate(e.target.value)} />
          </div>
          <button onClick={refreshAvailability} className="btn-secondary">Check Free Rooms</button>
        </div>

        <h2 className="mt-8 font-serif text-xl font-semibold">Select One or More Rooms (HTL-16, HTL-18)</h2>
        <div className="mt-4 space-y-3">
          {rooms.length === 0 ? (
            <p className="text-sm text-warm-muted">No rooms available for the selected dates.</p>
          ) : (
            rooms.map((r) => {
              const isPicked = Boolean(selected[r._id]);
              return (
                <div
                  key={r._id}
                  className={`flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4 transition ${
                    isPicked ? 'border-terracotta bg-terracotta/5' : 'border-sand-dark bg-ivory'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleRoom(r._id)}
                        className={`flex h-5 w-5 items-center justify-center rounded border ${
                          isPicked ? 'border-terracotta bg-terracotta text-white' : 'border-espresso/30'
                        }`}
                      >
                        {isPicked && <CheckCircle2 className="h-3.5 w-3.5" />}
                      </button>
                      <h3 className="font-serif text-lg font-semibold">
                        Room {r.roomNumber} — {r.type}
                      </h3>
                    </div>
                    <p className="mt-1 text-xs text-warm-muted">
                      {r.beds} bed(s) · Max occupancy: {r.maxOccupancy} guest(s)
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    {isPicked && (
                      <div className="flex items-center gap-2 text-xs">
                        <label>
                          Adults:
                          <input
                            type="number"
                            min={1}
                            max={r.maxOccupancy}
                            className="ml-1 w-14 rounded border border-sand-dark px-2 py-1"
                            value={selected[r._id].adults}
                            onChange={(e) =>
                              setSelected((prev) => ({
                                ...prev,
                                [r._id]: { ...prev[r._id], adults: Number(e.target.value) },
                              }))
                            }
                          />
                        </label>
                      </div>
                    )}
                    <div className="text-right">
                      <div className="font-serif text-xl font-semibold text-terracotta">
                        {formatMoney(r.pricePerNight)}
                      </div>
                      <div className="text-[11px] text-warm-muted">per night</div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {Object.keys(selected).length > 0 && (
          <div className="mt-6 flex justify-end">
            <button onClick={handleBook} disabled={loading} className="btn-primary">
              <Lock className="h-4 w-4" />
              {loading ? 'Locking Rooms...' : `Hold ${Object.keys(selected).length} Room(s) & Checkout`}
            </button>
          </div>
        )}

        <div className="mt-10 border-t border-sand-dark pt-6">
          <h2 className="flex items-center gap-2 font-serif text-xl font-semibold">
            <Star className="h-5 w-5 fill-ochre text-ochre" /> Guest Reviews ({reviews.length || hotel.ratingsCount || 0})
          </h2>

          {eligibleBookings.length > 0 ? (
            <form onSubmit={submitReview} className="mt-4 space-y-3 rounded-xl border border-sand-dark bg-sand/40 p-4">
              <div className="text-sm font-semibold text-espresso">Write a Verified Guest Review (HTL-23)</div>
              <div className="flex flex-wrap gap-3">
                <select
                  className="input-field max-w-xs text-xs"
                  value={selectedBookingId}
                  onChange={(e) => setSelectedBookingId(e.target.value)}
                >
                  {eligibleBookings.map((b) => (
                    <option key={b._id} value={b._id}>
                      Stay {b.bookingReference} ({String(b.checkInDate).slice(0, 10)})
                    </option>
                  ))}
                </select>
                <select
                  className="input-field w-28 text-xs"
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>{n} / 5 ★</option>
                  ))}
                </select>
              </div>
              <textarea
                required
                rows={3}
                className="input-field text-sm"
                placeholder="Tell future travelers about your stay..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              <button type="submit" className="btn-primary text-xs">
                Publish Review
              </button>
            </form>
          ) : (
            <p className="mt-2 text-xs text-warm-muted">
              Only travelers with a <strong>Completed</strong> stay at this hotel can submit a verified review (HTL-23).
            </p>
          )}

          <div className="mt-4 space-y-3">
            {reviews.length === 0 ? (
              <p className="text-sm text-warm-muted">No reviews submitted yet.</p>
            ) : (
              reviews.map((rev: any) => (
                <div key={rev._id} className="rounded-xl bg-sand/50 p-4 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-espresso">Rating: {rev.rating}/5 ★</span>
                    <span className="text-xs text-warm-muted">
                      {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString() : 'Just now'}
                    </span>
                  </div>
                  <p className="mt-1 text-warm-muted">{rev.comment}</p>
                  {rev.moderatorReply && (
                    <div className="mt-2 rounded-lg bg-ivory p-2.5 text-xs text-olive-dark">
                      <strong>Hotel Reply:</strong> {rev.moderatorReply}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
