'use client';

import React, { useState } from 'react';
import { Building2, PlusCircle, CalendarOff, MessageSquareReply } from 'lucide-react';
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
  const [availForm, setAvailForm] = useState({
    roomId: initialHotel?.rooms?.[0]?._id || '',
    availStart: '2026-12-10',
    availEnd: '2027-03-31',
    blockStart: '',
    blockEnd: '',
  });
  const [replyTargetId, setReplyTargetId] = useState('');
  const [replyText, setReplyText] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  if (!user || (user.role !== 'hotel_moderator' && user.role !== 'admin')) {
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
      setHotel((prev: any) => ({
        ...prev,
        rooms: [...(prev?.rooms || []), created],
      }));
      if (!availForm.roomId) {
        setAvailForm((prev) => ({ ...prev, roomId: created._id }));
      }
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

  const updateRoomAvailability = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!availForm.roomId) {
      setErr('Select a room first.');
      return;
    }
    setErr('');
    setMsg('');
    try {
      const body: any = {
        availableRanges: [{ startDate: availForm.availStart, endDate: availForm.availEnd }],
        blockedRanges:
          availForm.blockStart && availForm.blockEnd
            ? [{ startDate: availForm.blockStart, endDate: availForm.blockEnd }]
            : [],
      };
      await apiFetch(`/api/hotels/${hotel._id}/rooms/${availForm.roomId}/availability`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      });
      setMsg('Room availability and blocked maintenance dates updated (HTL-05, HTL-06).');
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const submitReviewReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyTargetId || !replyText.trim()) return;
    setErr('');
    setMsg('');
    try {
      await apiFetch(`/api/reviews/${replyTargetId}/reply`, {
        method: 'POST',
        body: JSON.stringify({ reply: replyText.trim() }),
      });
      setMsg('Reply published on guest review (HTL-26).');
      setReplyTargetId('');
      setReplyText('');
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const roomsList = hotel?.rooms || hotel?.availableRooms || [];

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

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <form onSubmit={updateRoomAvailability} className="card-editorial space-y-3">
          <h2 className="flex items-center gap-2 font-serif text-xl font-semibold">
            <CalendarOff className="h-5 w-5 text-olive" /> Room Availability &amp; Blocked Dates (HTL-05, HTL-06)
          </h2>
          {roomsList.length > 0 ? (
            <select
              className="input-field"
              value={availForm.roomId}
              onChange={(e) => setAvailForm({ ...availForm, roomId: e.target.value })}
            >
              <option value="">Select a room...</option>
              {roomsList.map((r: any) => (
                <option key={r._id} value={r._id}>Room {r.roomNumber} — {r.type}</option>
              ))}
            </select>
          ) : (
            <input
              className="input-field"
              placeholder="Room ObjectId"
              value={availForm.roomId}
              onChange={(e) => setAvailForm({ ...availForm, roomId: e.target.value })}
            />
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-warm-muted">Bookable From</label>
              <input type="date" required className="input-field" value={availForm.availStart} onChange={(e) => setAvailForm({ ...availForm, availStart: e.target.value })} />
            </div>
            <div>
              <label className="text-xs text-warm-muted">Bookable Until</label>
              <input type="date" required className="input-field" value={availForm.availEnd} onChange={(e) => setAvailForm({ ...availForm, availEnd: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-warm-muted">Blocked Maintenance From (Optional)</label>
              <input type="date" className="input-field" value={availForm.blockStart} onChange={(e) => setAvailForm({ ...availForm, blockStart: e.target.value })} />
            </div>
            <div>
              <label className="text-xs text-warm-muted">Blocked Until (Optional)</label>
              <input type="date" className="input-field" value={availForm.blockEnd} onChange={(e) => setAvailForm({ ...availForm, blockEnd: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="btn-outline w-full">Save Room Schedule</button>
        </form>

        <form onSubmit={submitReviewReply} className="card-editorial space-y-3">
          <h2 className="flex items-center gap-2 font-serif text-xl font-semibold">
            <MessageSquareReply className="h-5 w-5 text-terracotta" /> Reply to Guest Review (HTL-26)
          </h2>
          {(hotel?.recentReviews || []).length > 0 ? (
            <select
              className="input-field"
              value={replyTargetId}
              onChange={(e) => setReplyTargetId(e.target.value)}
            >
              <option value="">Select a guest review...</option>
              {hotel.recentReviews.map((rev: any) => (
                <option key={rev._id} value={rev._id}>
                  {rev.rating}★ — {String(rev.comment || '').slice(0, 50)}
                </option>
              ))}
            </select>
          ) : (
            <input
              className="input-field"
              placeholder="Review ObjectId"
              value={replyTargetId}
              onChange={(e) => setReplyTargetId(e.target.value)}
            />
          )}
          <textarea
            rows={3}
            required
            className="input-field text-sm"
            placeholder="Write your official hotel management reply..."
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
          />
          <button type="submit" className="btn-secondary w-full">Post Reply</button>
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
