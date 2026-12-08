'use client';

import React, { useState } from 'react';
import { Building2, PlusCircle } from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';

export function HotelModeratorClient({
  user,
  initialHotel,
  initialReservations,
}: {
  user: any;
  initialHotel: any;
  initialReservations: any[];
}) {
  const [hotel, setHotel] = useState(initialHotel);
  const [roomForm, setRoomForm] = useState({
    roomNumber: '',
    type: 'Deluxe Room',
    beds: 2,
    maxOccupancy: 3,
    pricePerNight: 180,
  });
  const [policyForm, setPolicyForm] = useState({
    checkInTime: initialHotel?.checkInTime || '14:00',
    checkOutTime: initialHotel?.checkOutTime || '11:00',
  });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  if (!user || user.role !== 'hotel_moderator') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center text-warm-muted">
        Hotel Moderator access required.
      </div>
    );
  }

  const addRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      const created = await apiFetch(`/api/hotels/${hotel._id}/rooms`, {
        method: 'POST',
        body: JSON.stringify({
          ...roomForm,
          beds: Number(roomForm.beds),
          maxOccupancy: Number(roomForm.maxOccupancy),
          pricePerNight: Number(roomForm.pricePerNight),
        }),
      });
      setMsg(`Room ${created.roomNumber} added (HTL-03)!`);
      setRoomForm({ roomNumber: '', type: 'Deluxe Room', beds: 2, maxOccupancy: 3, pricePerNight: 180 });
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const savePolicies = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    try {
      const updated = await apiFetch(`/api/hotels/${hotel._id}/policies`, {
        method: 'PUT',
        body: JSON.stringify({
          checkInTime: policyForm.checkInTime,
          checkOutTime: policyForm.checkOutTime,
          cancellationTiers: hotel.cancellationTiers || [
            { daysBeforeCheckIn: 5, refundPercentage: 100 },
            { daysBeforeCheckIn: 2, refundPercentage: 50 },
            { daysBeforeCheckIn: 0, refundPercentage: 0 },
          ],
        }),
      });
      setHotel(updated);
      setMsg('Hotel check-in/out & cancellation policies saved (HTL-09, HTL-10).');
    } catch (e: any) {
      setErr(e.message);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <span className="badge-terracotta"><Building2 className="mr-1 h-3.5 w-3.5" /> Hotel Moderator</span>
      <h1 className="mt-2 font-serif text-3xl font-semibold text-espresso">
        {hotel?.name || 'Assigned Hotel'} Management
      </h1>

      {err && <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{err}</div>}
      {msg && <div className="mt-4 rounded-xl bg-olive/10 p-3 text-sm text-olive-dark">{msg}</div>}

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <form onSubmit={addRoom} className="card-editorial space-y-3">
          <h2 className="flex items-center gap-2 font-serif text-xl font-semibold">
            <PlusCircle className="h-5 w-5 text-terracotta" /> Add Bookable Room (HTL-03)
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <input className="input-field" placeholder="Room # (e.g. 204)" required value={roomForm.roomNumber} onChange={(e) => setRoomForm({ ...roomForm, roomNumber: e.target.value })} />
            <input className="input-field" placeholder="Type" required value={roomForm.type} onChange={(e) => setRoomForm({ ...roomForm, type: e.target.value })} />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input type="number" min={1} className="input-field" placeholder="Beds" value={roomForm.beds} onChange={(e) => setRoomForm({ ...roomForm, beds: Number(e.target.value) })} />
            <input type="number" min={1} className="input-field" placeholder="Max Guests" value={roomForm.maxOccupancy} onChange={(e) => setRoomForm({ ...roomForm, maxOccupancy: Number(e.target.value) })} />
            <input type="number" min={1} className="input-field" placeholder="$/Night" value={roomForm.pricePerNight} onChange={(e) => setRoomForm({ ...roomForm, pricePerNight: Number(e.target.value) })} />
          </div>
          <button type="submit" className="btn-primary w-full">Add Room</button>
        </form>

        <form onSubmit={savePolicies} className="card-editorial space-y-3">
          <h2 className="font-serif text-xl font-semibold">Check-In &amp; Check-Out Times (HTL-09)</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-warm-muted">Check-In Time</label>
              <input className="input-field" value={policyForm.checkInTime} onChange={(e) => setPolicyForm({ ...policyForm, checkInTime: e.target.value })} />
            </div>
            <div>
              <label className="text-xs text-warm-muted">Check-Out Time</label>
              <input className="input-field" value={policyForm.checkOutTime} onChange={(e) => setPolicyForm({ ...policyForm, checkOutTime: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="btn-secondary">Update Policies</button>
        </form>
      </div>

      <div className="mt-6 card-editorial overflow-x-auto">
        <h2 className="font-serif text-xl font-semibold">Hotel Reservations ({initialReservations.length})</h2>
        <table className="mt-4 w-full text-left text-sm">
          <thead className="border-b border-sand-dark text-xs uppercase text-warm-muted">
            <tr>
              <th className="py-2">Reference</th>
              <th className="py-2">Guest</th>
              <th className="py-2">Dates</th>
              <th className="py-2">Total</th>
              <th className="py-2">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand">
            {initialReservations.map((r) => (
              <tr key={r._id}>
                <td className="py-2.5 font-mono text-xs">{r.bookingReference}</td>
                <td className="py-2.5">{r.userId?.name || 'Guest'}</td>
                <td className="py-2.5 text-xs">{String(r.checkInDate).slice(0, 10)} → {String(r.checkOutDate).slice(0, 10)}</td>
                <td className="py-2.5">{formatMoney(r.totalAmount, r.currency)}</td>
                <td className="py-2.5"><span className="badge-sand">{r.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
