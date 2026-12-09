'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { UserPlus, Trash2, Lock, ArrowLeftRight } from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';

function computeDefaultReturnDate(outboundIso?: string): string {
  const base = outboundIso ? new Date(outboundIso) : new Date();
  if (Number.isNaN(base.getTime())) {
    const fallback = new Date();
    fallback.setDate(fallback.getDate() + 3);
    return fallback.toISOString().slice(0, 10);
  }
  base.setUTCDate(base.getUTCDate() + 3);
  return base.toISOString().slice(0, 10);
}

export function FlightBookingClient({ flight }: { flight: any }) {
  const router = useRouter();
  const [cabinCategory, setCabinCategory] = useState(
    flight?.cabins?.[0]?.category || 'Economy',
  );
  const [returnDate, setReturnDate] = useState(() =>
    computeDefaultReturnDate(flight?.departureTimeUtc),
  );
  const [returnOptions, setReturnOptions] = useState<any[]>([]);
  const [returnFlightId, setReturnFlightId] = useState('');
  const [returnLoading, setReturnLoading] = useState(false);
  const [returnError, setReturnError] = useState('');
  const [passengers, setPassengers] = useState([
    {
      fullName: '',
      dateOfBirth: '1998-05-14',
      passportOrId: '',
      passengerType: 'adult',
      extraBags: 0,
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!flight?.departureAirport || !flight?.arrivalAirport || !returnDate) return;
    let cancelled = false;
    setReturnLoading(true);
    setReturnError('');
    setReturnFlightId('');

    const qs = new URLSearchParams({
      departureAirport: flight.arrivalAirport,
      arrivalAirport: flight.departureAirport,
      departureDate: returnDate,
    });

    apiFetch<{ outbound?: any[] }>(`/api/flights/search?${qs.toString()}`)
      .then((res) => {
        if (cancelled) return;
        const list = Array.isArray(res?.outbound) ? res.outbound : [];
        setReturnOptions(list.filter((f: any) => f._id !== flight._id));
      })
      .catch((e: any) => {
        if (cancelled) return;
        setReturnOptions([]);
        setReturnError(e?.message || 'Could not load return flights for this date.');
      })
      .finally(() => {
        if (!cancelled) setReturnLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [flight?._id, flight?.departureAirport, flight?.arrivalAirport, returnDate]);

  if (!flight) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-warm-muted">Flight not found.</p>
        <Link href="/flights" className="btn-primary mt-4">Back to Flights</Link>
      </div>
    );
  }

  const selectedCabin = (flight.cabins || []).find(
    (c: any) => c.category === cabinCategory,
  );
  const selectedReturnFlight = returnOptions.find((f) => f._id === returnFlightId);
  const returnCabin = selectedReturnFlight
    ? (selectedReturnFlight.cabins || []).find((c: any) => c.category === cabinCategory)
    : null;
  const bagPrice = flight.airline?.baggagePolicy?.extraBagPrice || 35;
  const legCount = returnFlightId ? 2 : 1;

  const estimatedTotal = passengers.reduce((sum, p) => {
    const perSeatFare = (selectedCabin?.price || 0) + (returnCabin?.price || 0);
    const base = p.passengerType === 'infant' ? perSeatFare * 0.1 : perSeatFare;
    return sum + base + (Number(p.extraBags) || 0) * bagPrice * legCount;
  }, 0);

  const addPassenger = () => {
    setPassengers((prev) => [
      ...prev,
      {
        fullName: '',
        dateOfBirth: '2000-01-01',
        passportOrId: '',
        passengerType: 'adult',
        extraBags: 0,
      },
    ]);
  };

  const updatePassenger = (idx: number, field: string, value: any) => {
    setPassengers((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, [field]: value } : p)),
    );
  };

  const removePassenger = (idx: number) => {
    if (passengers.length <= 1) return;
    setPassengers((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload: any = {
        outboundFlightId: flight._id,
        cabinCategory,
        passengers: passengers.map((p) => ({
          ...p,
          extraBags: Number(p.extraBags) || 0,
        })),
      };
      if (returnFlightId) {
        payload.returnFlightId = returnFlightId;
      }
      const res = await apiFetch<{ booking: any }>('/api/flight-bookings', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      router.push(`/checkout/flight/${res.booking._id}`);
    } catch (err: any) {
      setError(err.message || 'Could not hold seats. Please sign in and verify passenger details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <span className="badge-terracotta">Step 1 of 2 · Atomic 10-Minute Seat Hold</span>
      <h1 className="mt-2 font-serif text-3xl font-semibold text-espresso">
        Passenger Details — {flight.flightNumber} ({flight.departureAirport} → {flight.arrivalAirport})
      </h1>

      {error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <div className="card-editorial space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase text-warm-muted">
                Select Cabin Category
              </label>
              <select
                className="input-field"
                value={cabinCategory}
                onChange={(e) => setCabinCategory(e.target.value)}
              >
                {(flight.cabins || []).map((c: any) => (
                  <option key={c.category} value={c.category}>
                    {c.category} — {formatMoney(c.price)} ({c.seatsRemaining} left)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase text-warm-muted">
                <ArrowLeftRight className="h-3.5 w-3.5 text-terracotta" /> Optional Return Date ({flight.arrivalAirport} → {flight.departureAirport})
              </label>
              <input
                type="date"
                className="input-field"
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase text-warm-muted">
              Return Flight Selection (Optional Round-Trip)
            </label>
            <select
              className="input-field"
              value={returnFlightId}
              disabled={returnLoading}
              onChange={(e) => setReturnFlightId(e.target.value)}
            >
              <option value="">One-way only</option>
              {returnOptions.map((rf) => {
                const rc = (rf.cabins || []).find((c: any) => c.category === cabinCategory);
                return (
                  <option key={rf._id} value={rf._id}>
                    {rf.flightNumber} ({rf.departureAirport} → {rf.arrivalAirport}) ·{' '}
                    {String(rf.departureTimeUtc || '').slice(0, 16).replace('T', ' ')} UTC
                    {rc ? ` · +${formatMoney(rc.price)}` : ''}
                  </option>
                );
              })}
            </select>
            {returnLoading && (
              <p className="mt-1 text-xs text-warm-muted">Searching return flights for {returnDate}...</p>
            )}
            {!returnLoading && returnError && (
              <p className="mt-1 text-xs text-red-700">{returnError}</p>
            )}
            {!returnLoading && !returnError && returnOptions.length === 0 && (
              <p className="mt-1 text-xs text-warm-muted">
                No return flights scheduled on {returnDate} for {flight.arrivalAirport} → {flight.departureAirport}. Pick another date or continue one-way.
              </p>
            )}
          </div>
        </div>

        <div className="space-y-4">
          {passengers.map((p, idx) => (
            <div key={idx} className="card-editorial space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-lg font-semibold">Passenger #{idx + 1}</h3>
                {passengers.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removePassenger(idx)}
                    className="flex items-center gap-1 text-xs text-red-700 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                )}
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <input
                  required
                  className="input-field"
                  placeholder="Full Name (as on passport)"
                  value={p.fullName}
                  onChange={(e) => updatePassenger(idx, 'fullName', e.target.value)}
                />
                <input
                  required
                  className="input-field"
                  placeholder="Passport or National ID"
                  value={p.passportOrId}
                  onChange={(e) => updatePassenger(idx, 'passportOrId', e.target.value)}
                />
              </div>
              <div className="grid gap-3 md:grid-cols-3">
                <div>
                  <label className="text-xs text-warm-muted">Date of Birth</label>
                  <input
                    type="date"
                    required
                    className="input-field"
                    value={p.dateOfBirth}
                    onChange={(e) => updatePassenger(idx, 'dateOfBirth', e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs text-warm-muted">Passenger Type</label>
                  <select
                    className="input-field"
                    value={p.passengerType}
                    onChange={(e) => updatePassenger(idx, 'passengerType', e.target.value)}
                  >
                    <option value="adult">Adult (12+)</option>
                    <option value="child">Child (2-11)</option>
                    <option value="infant">Infant (&lt;2, 10% fare)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-warm-muted">
                    Extra Bags ({formatMoney(bagPrice * legCount)} {legCount === 2 ? 'round-trip' : 'each'})
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={flight.airline?.baggagePolicy?.maxExtraBagsPerPassenger ?? 2}
                    className="input-field"
                    value={p.extraBags}
                    onChange={(e) => updatePassenger(idx, 'extraBags', Number(e.target.value))}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="card-editorial flex flex-wrap items-center justify-between gap-4 bg-sand/70">
          <button type="button" onClick={addPassenger} className="btn-outline">
            <UserPlus className="h-4 w-4" /> Add Passenger
          </button>
          <div className="flex items-center gap-5">
            <div className="text-right">
              <div className="text-xs uppercase text-warm-muted">
                Estimated Total ({returnFlightId ? 'Round-Trip' : 'One-Way'})
              </div>
              <div className="font-serif text-2xl font-semibold text-terracotta">
                {formatMoney(estimatedTotal)}
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary">
              <Lock className="h-4 w-4" />
              {loading ? 'Holding Seats...' : 'Hold Seats & Continue to Checkout'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
