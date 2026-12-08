'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { UserPlus, Trash2, Lock } from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';

export function FlightBookingClient({ flight }: { flight: any }) {
  const router = useRouter();
  const [cabinCategory, setCabinCategory] = useState(
    flight?.cabins?.[0]?.category || 'Economy',
  );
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
  const bagPrice = flight.airline?.baggagePolicy?.extraBagPrice || 35;

  const estimatedTotal = passengers.reduce((sum, p) => {
    const fare = selectedCabin?.price || 0;
    const base = p.passengerType === 'infant' ? fare * 0.1 : fare;
    return sum + base + (Number(p.extraBags) || 0) * bagPrice;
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
      const res = await apiFetch<{ booking: any }>('/api/flight-bookings', {
        method: 'POST',
        body: JSON.stringify({
          outboundFlightId: flight._id,
          cabinCategory,
          passengers: passengers.map((p) => ({
            ...p,
            extraBags: Number(p.extraBags) || 0,
          })),
        }),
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
        <div className="card-editorial">
          <label className="mb-2 block text-xs font-semibold uppercase text-warm-muted">
            Select Cabin Category
          </label>
          <select
            className="input-field max-w-xs"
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

        <div className="space-y-4">
          {passengers.map((p, idx) => (
            <div key={idx} className="card-editorial space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-lg font-semibold">Passenger #{idx + 1}</h3>
                {passengers.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removePassenger(idx)}
                    className="text-xs text-red-700 hover:underline flex items-center gap-1"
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
                  <label className="text-xs text-warm-muted">Extra Bags ({formatMoney(bagPrice)} each)</label>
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

        <div className="flex flex-wrap items-center justify-between gap-4 card-editorial bg-sand/70">
          <button type="button" onClick={addPassenger} className="btn-outline">
            <UserPlus className="h-4 w-4" /> Add Passenger
          </button>
          <div className="flex items-center gap-5">
            <div className="text-right">
              <div className="text-xs uppercase text-warm-muted">Estimated Total</div>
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
