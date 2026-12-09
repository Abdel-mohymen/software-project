'use client';

import React, { useState } from 'react';
import { Plane, Download, PlusCircle } from 'lucide-react';
import { API_BASE, apiFetch } from '@/lib/api';

export function AirlineModeratorClient({
  user,
  initialAirline,
  airports,
}: {
  user: any;
  initialAirline: any;
  airports: any[];
}) {
  const [airline, setAirline] = useState(initialAirline);
  const [flightForm, setFlightForm] = useState({
    flightNumber: '',
    departureAirport: 'CAI',
    arrivalAirport: 'CDG',
    departureTimeLocal: '2026-12-22T09:00',
    arrivalTimeLocal: '2026-12-22T13:30',
  });
  const [cabinForm, setCabinForm] = useState({
    flightId: '',
    category: 'Economy',
    seatCount: 120,
    price: 340,
    freeBaggageCount: 1,
    maxBagWeightKg: 23,
  });
  const [baggageForm, setBaggageForm] = useState({
    extraBagPrice: initialAirline?.baggagePolicy?.extraBagPrice || 35,
    maxExtraBagsPerPassenger: initialAirline?.baggagePolicy?.maxExtraBagsPerPassenger || 2,
  });
  const [inspectFlightId, setInspectFlightId] = useState('');
  const [bookingsData, setBookingsData] = useState<any>(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const [cancelTiers, setCancelTiers] = useState([
    { daysBeforeDeparture: 7, refundPercentage: 100 },
    { daysBeforeDeparture: 2, refundPercentage: 50 },
    { daysBeforeDeparture: 0, refundPercentage: 0 },
  ]);

  if (!user || (user.role !== 'airline_moderator' && user.role !== 'admin')) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center text-warm-muted">
        Airline Moderator access required.
      </div>
    );
  }

  const createFlight = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      const created = await apiFetch('/api/flights', {
        method: 'POST',
        body: JSON.stringify(flightForm),
      });
      setCabinForm((prev) => ({ ...prev, flightId: created._id }));
      setInspectFlightId(created._id);
      setMsg(`Flight ${created.flightNumber} created! ID: ${created._id}`);
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const addCabin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      await apiFetch(`/api/flights/${cabinForm.flightId}/cabins`, {
        method: 'POST',
        body: JSON.stringify({
          category: cabinForm.category,
          seatCount: Number(cabinForm.seatCount),
          price: Number(cabinForm.price),
          freeBaggageCount: Number(cabinForm.freeBaggageCount),
          maxBagWeightKg: Number(cabinForm.maxBagWeightKg),
        }),
      });
      setMsg(`Added ${cabinForm.category} cabin to flight ${cabinForm.flightId}.`);
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const saveBaggage = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    try {
      const updated = await apiFetch(`/api/airlines/${airline._id}/baggage-policy`, {
        method: 'PUT',
        body: JSON.stringify({
          extraBagPrice: Number(baggageForm.extraBagPrice),
          maxExtraBagsPerPassenger: Number(baggageForm.maxExtraBagsPerPassenger),
        }),
      });
      setAirline(updated);
      setMsg('Baggage policy updated (FLT-08).');
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const saveCancellationPolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      const updated = await apiFetch(`/api/airlines/${airline._id}/cancellation-policy`, {
        method: 'PUT',
        body: JSON.stringify({
          tiers: cancelTiers.map((t) => ({
            daysBeforeDeparture: Number(t.daysBeforeDeparture),
            refundPercentage: Number(t.refundPercentage),
          })),
        }),
      });
      setAirline(updated);
      setMsg('Airline cancellation tiers updated (FLT-09).');
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const loadFlightBookings = async () => {
    setErr('');
    try {
      const data = await apiFetch(`/api/flights/${inspectFlightId}/bookings`);
      setBookingsData(data);
    } catch (e: any) {
      setErr(e.message);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <span className="badge-terracotta"><Plane className="mr-1 h-3.5 w-3.5" /> Airline Moderator</span>
      <h1 className="mt-2 font-serif text-3xl font-semibold text-espresso">
        {airline?.name || 'Assigned Airline'} Operations ({airline?.code})
      </h1>

      {err && <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{err}</div>}
      {msg && <div className="mt-4 rounded-xl bg-olive/10 p-3 text-sm text-olive-dark">{msg}</div>}

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <form onSubmit={createFlight} className="card-editorial space-y-3">
          <h2 className="flex items-center gap-2 font-serif text-xl font-semibold">
            <PlusCircle className="h-5 w-5 text-terracotta" /> Schedule New Flight (FLT-03)
          </h2>
          <input className="input-field" placeholder="Flight Number (e.g. MS810)" required value={flightForm.flightNumber} onChange={(e) => setFlightForm({ ...flightForm, flightNumber: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <select className="input-field" value={flightForm.departureAirport} onChange={(e) => setFlightForm({ ...flightForm, departureAirport: e.target.value })}>
              {airports.map((a) => <option key={a.iata_code} value={a.iata_code}>{a.iata_code} ({a.city_id})</option>)}
            </select>
            <select className="input-field" value={flightForm.arrivalAirport} onChange={(e) => setFlightForm({ ...flightForm, arrivalAirport: e.target.value })}>
              {airports.map((a) => <option key={a.iata_code} value={a.iata_code}>{a.iata_code} ({a.city_id})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-warm-muted">Departure Local</label>
              <input className="input-field" type="datetime-local" value={flightForm.departureTimeLocal} onChange={(e) => setFlightForm({ ...flightForm, departureTimeLocal: e.target.value })} />
            </div>
            <div>
              <label className="text-xs text-warm-muted">Arrival Local</label>
              <input className="input-field" type="datetime-local" value={flightForm.arrivalTimeLocal} onChange={(e) => setFlightForm({ ...flightForm, arrivalTimeLocal: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="btn-primary w-full">Create Flight</button>
        </form>

        <form onSubmit={addCabin} className="card-editorial space-y-3">
          <h2 className="font-serif text-xl font-semibold">Add Cabin Inventory (FLT-04)</h2>
          <input className="input-field" placeholder="Flight ObjectId" required value={cabinForm.flightId} onChange={(e) => setCabinForm({ ...cabinForm, flightId: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <select className="input-field" value={cabinForm.category} onChange={(e) => setCabinForm({ ...cabinForm, category: e.target.value })}>
              <option value="Economy">Economy</option>
              <option value="Premium Economy">Premium Economy</option>
              <option value="Business">Business</option>
              <option value="First">First</option>
            </select>
            <input className="input-field" type="number" min={1} placeholder="Seats" value={cabinForm.seatCount} onChange={(e) => setCabinForm({ ...cabinForm, seatCount: Number(e.target.value) })} />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input className="input-field" type="number" min={1} placeholder="Price $" value={cabinForm.price} onChange={(e) => setCabinForm({ ...cabinForm, price: Number(e.target.value) })} />
            <input className="input-field" type="number" min={0} placeholder="Free Bags" value={cabinForm.freeBaggageCount} onChange={(e) => setCabinForm({ ...cabinForm, freeBaggageCount: Number(e.target.value) })} />
            <input className="input-field" type="number" min={1} placeholder="Max Kg" value={cabinForm.maxBagWeightKg} onChange={(e) => setCabinForm({ ...cabinForm, maxBagWeightKg: Number(e.target.value) })} />
          </div>
          <button type="submit" className="btn-secondary w-full">Add Cabin</button>
        </form>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <form onSubmit={saveBaggage} className="card-editorial space-y-3">
          <h2 className="font-serif text-xl font-semibold">Extra Baggage Policy (FLT-08)</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-warm-muted">Extra Bag Price ($)</label>
              <input type="number" min={1} className="input-field" value={baggageForm.extraBagPrice} onChange={(e) => setBaggageForm({ ...baggageForm, extraBagPrice: Number(e.target.value) })} />
            </div>
            <div>
              <label className="text-xs text-warm-muted">Max Extra Bags / Pax</label>
              <input type="number" min={0} className="input-field" value={baggageForm.maxExtraBagsPerPassenger} onChange={(e) => setBaggageForm({ ...baggageForm, maxExtraBagsPerPassenger: Number(e.target.value) })} />
            </div>
          </div>
          <button type="submit" className="btn-outline">Save Policy</button>
        </form>

        <div className="card-editorial space-y-3">
          <h2 className="font-serif text-xl font-semibold">Passenger Manifest &amp; CSV Export (FLT-29)</h2>
          <div className="flex gap-2">
            <input className="input-field" placeholder="Flight ObjectId" value={inspectFlightId} onChange={(e) => setInspectFlightId(e.target.value)} />
            <button onClick={loadFlightBookings} className="btn-secondary shrink-0">Inspect</button>
          </div>
          {inspectFlightId && (
            <a
              href={`${API_BASE}/api/flights/${inspectFlightId}/passengers/export`}
              target="_blank"
              rel="noreferrer"
              className="btn-outline inline-flex"
            >
              <Download className="h-4 w-4" /> Export Passengers CSV
            </a>
          )}
          {bookingsData && (
            <div className="rounded-xl bg-sand/60 p-3 text-xs">
              <strong>Flight {bookingsData.flightNumber}</strong> · {bookingsData.bookings?.length || 0} booking(s)
            </div>
          )}
        </div>
      </div>
      <form onSubmit={saveCancellationPolicy} className="mt-6 card-editorial space-y-3">
        <h2 className="font-serif text-xl font-semibold">Airline Cancellation Policy Tiers (FLT-09)</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {cancelTiers.map((tier, idx) => (
            <div key={idx} className="rounded-xl bg-sand/60 p-3 space-y-2 text-xs">
              <div className="font-semibold text-espresso">Tier #{idx + 1}</div>
              <label className="block text-warm-muted">
                Days Before Departure
                <input
                  type="number"
                  min={0}
                  className="input-field mt-1"
                  value={tier.daysBeforeDeparture}
                  onChange={(e) =>
                    setCancelTiers((prev) =>
                      prev.map((t, i) => (i === idx ? { ...t, daysBeforeDeparture: Number(e.target.value) } : t)),
                    )
                  }
                />
              </label>
              <label className="block text-warm-muted">
                Refund %
                <input
                  type="number"
                  min={0}
                  max={100}
                  className="input-field mt-1"
                  value={tier.refundPercentage}
                  onChange={(e) =>
                    setCancelTiers((prev) =>
                      prev.map((t, i) => (i === idx ? { ...t, refundPercentage: Number(e.target.value) } : t)),
                    )
                  }
                />
              </label>
            </div>
          ))}
        </div>
        <button type="submit" className="btn-outline">Save Cancellation Tiers</button>
      </form>
    </div>
  );
}
