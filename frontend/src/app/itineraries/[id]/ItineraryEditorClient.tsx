'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  ArrowUp,
  ArrowDown,
  Trash2,
  Globe,
  Lock,
  FileDown,
  DollarSign,
  Plane,
  Building2,
  ImagePlus,
} from 'lucide-react';
import { API_BASE, apiFetch, formatMoney } from '@/lib/api';

export function ItineraryEditorClient({
  initialItinerary,
  cities,
  currencies,
}: {
  initialItinerary: any;
  cities: any[];
  currencies: string[];
}) {
  const [itn, setItn] = useState(initialItinerary);
  const [displayCurrency, setDisplayCurrency] = useState(
    initialItinerary?.budgetSummary?.displayCurrency || 'USD',
  );
  const [newDayCity, setNewDayCity] = useState(cities?.[0]?.city_id || 'cairo');
  const [newDayNotes, setNewDayNotes] = useState('');
  const [activityForm, setActivityForm] = useState({
    dayId: '',
    name: '',
    cost: 0,
    currency: 'USD',
  });
  const [budgetForm, setBudgetForm] = useState({
    dayId: '',
    category: 'food',
    amount: 25,
    currency: 'USD',
    note: '',
  });
  const [transportForm, setTransportForm] = useState({
    dayNumber: 1,
    mode: 'train',
    fromCity: cities?.[0]?.city_id || 'cairo',
    toCity: cities?.[1]?.city_id || cities?.[0]?.city_id || 'alexandria',
    amount: 45,
    currency: 'USD',
  });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  if (!itn) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center text-warm-muted">
        Itinerary not found or private.
      </div>
    );
  }

  const reload = async (curr = displayCurrency) => {
    const fresh = await apiFetch<any>(`/api/itineraries/${itn._id}?currency=${curr}`);
    setItn(fresh);
  };

  const handleCurrencyChange = async (curr: string) => {
    setDisplayCurrency(curr);
    setErr('');
    try {
      await reload(curr);
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const toggleVisibility = async () => {
    const next = itn.visibility === 'public' ? 'private' : 'public';
    await apiFetch(`/api/itineraries/${itn._id}`, {
      method: 'PATCH',
      body: JSON.stringify({ visibility: next }),
    });
    setMsg(`Visibility updated to ${next}.`);
    await reload();
  };

  const addDay = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    try {
      await apiFetch(`/api/itineraries/${itn._id}/days`, {
        method: 'POST',
        body: JSON.stringify({ city_id: newDayCity, notes: newDayNotes }),
      });
      setNewDayNotes('');
      await reload();
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const moveDay = async (dayId: string, newPosition: number) => {
    await apiFetch(`/api/itineraries/${itn._id}/days/reorder`, {
      method: 'PATCH',
      body: JSON.stringify({ dayId, newPosition }),
    });
    await reload();
  };

  const deleteDay = async (dayId: string) => {
    await apiFetch(`/api/itineraries/${itn._id}/days/${dayId}`, { method: 'DELETE' });
    await reload();
  };

  const addActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetDayId = activityForm.dayId || itn.days?.[0]?._id;
    if (!targetDayId) return;
    await apiFetch(`/api/itineraries/${itn._id}/days/${targetDayId}/activities`, {
      method: 'POST',
      body: JSON.stringify({
        name: activityForm.name,
        cost: Number(activityForm.cost),
        currency: activityForm.currency,
      }),
    });
    setActivityForm({ ...activityForm, name: '', cost: 0 });
    await reload();
  };

  const addBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetDayId = budgetForm.dayId || itn.days?.[0]?._id;
    if (!targetDayId) return;
    await apiFetch(`/api/itineraries/${itn._id}/days/${targetDayId}/budgets`, {
      method: 'POST',
      body: JSON.stringify({
        category: budgetForm.category,
        amount: Number(budgetForm.amount),
        currency: budgetForm.currency,
        note: budgetForm.note,
      }),
    });
    setBudgetForm({ ...budgetForm, note: '' });
    await reload();
  };

  const addTransportCost = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      await apiFetch(`/api/itineraries/${itn._id}/transport-costs`, {
        method: 'POST',
        body: JSON.stringify({
          dayNumber: Number(transportForm.dayNumber),
          mode: transportForm.mode,
          fromCity: transportForm.fromCity,
          toCity: transportForm.toCity,
          amount: Number(transportForm.amount),
          currency: transportForm.currency,
        }),
      });
      await reload();
      setMsg('Intercity transport cost added and budget summary recalculated (ITN-16).');
    } catch (ex: any) {
      setErr(ex.message);
    }
  };

  const uploadActivityPhoto = async (activityId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr('');
    setMsg('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      await apiFetch(`/api/activities/${activityId}/images`, {
        method: 'POST',
        body: fd,
      });
      await reload();
      setMsg('Activity image uploaded (ITN-12, GEN-08).');
    } catch (ex: any) {
      setErr(ex.message);
    } finally {
      e.target.value = '';
    }
  };

  const summary = itn.budgetSummary || { grandTotal: 0, byCategory: {}, displayCurrency };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className={itn.visibility === 'public' ? 'badge-olive' : 'badge-sand'}>
              {itn.visibility === 'public' ? <Globe className="mr-1 h-3 w-3" /> : <Lock className="mr-1 h-3 w-3" />}
              {itn.visibility}
            </span>
            <span className="text-xs text-warm-muted">Starts {itn.startDate}</span>
          </div>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-espresso">{itn.title}</h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <button onClick={toggleVisibility} className="btn-outline text-xs">
            Switch to {itn.visibility === 'public' ? 'Private' : 'Public'}
          </button>
          <a
            href={`${API_BASE}/api/itineraries/${itn._id}/pdf`}
            target="_blank"
            rel="noreferrer"
            className="btn-secondary text-xs"
          >
            <FileDown className="h-4 w-4" /> Export PDF
          </a>
        </div>
      </div>

      {err && <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{err}</div>}
      {msg && <div className="mt-4 rounded-xl bg-olive/10 p-3 text-sm text-olive-dark">{msg}</div>}

      {/* FXRatesAPI Live Budget Summary Bar */}
      <div className="mt-6 card-editorial bg-espresso text-ivory">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="flex items-center gap-1.5 text-xs uppercase tracking-widest text-ochre">
              <DollarSign className="h-4 w-4" /> Live FXRatesAPI Budget Summary (ITN-18)
            </p>
            <p className="mt-1 font-serif text-3xl font-semibold text-ivory">
              {formatMoney(summary.grandTotal, summary.displayCurrency)}
            </p>
            <p className="text-xs text-sand/70">
              Rate Date: {summary.exchangeRateDate || 'Today'} · Source: {summary.exchangeRateSource || 'cached'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-sand/80">Display Currency:</label>
            <select
              className="rounded-lg border border-sand/20 bg-ivory px-3 py-1.5 text-sm font-semibold text-espresso"
              value={displayCurrency}
              onChange={(e) => handleCurrencyChange(e.target.value)}
            >
              {currencies.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Consecutive City Groups (ITN-09) */}
      {(itn.cityGroups || []).length > 0 && (
        <div className="mt-6 flex flex-wrap gap-3">
          {itn.cityGroups.map((g: any) => (
            <div key={g.groupIndex} className="rounded-xl border border-sand-dark bg-sand/70 px-4 py-2.5 text-xs">
              <div className="font-serif text-sm font-semibold uppercase text-espresso">
                {g.city_id} ({g.dayCount} day{g.dayCount > 1 ? 's' : ''})
              </div>
              <div className="text-warm-muted">
                {g.startDate} → {g.endDate} · Subtotal: <strong>{formatMoney(g.budgetSubtotal, displayCurrency)}</strong>
              </div>
              <div className="mt-1.5 flex gap-3">
                <Link href={`/hotels?city=${g.city_id}&checkInDate=${g.startDate}&checkOutDate=${g.endDate}`} className="inline-flex items-center gap-1 text-olive hover:underline">
                  <Building2 className="h-3 w-3" /> Hotels
                </Link>
                <Link href={`/flights?departureDate=${g.startDate}`} className="inline-flex items-center gap-1 text-terracotta hover:underline">
                  <Plane className="h-3 w-3" /> Flights
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Days Timeline + Add Day */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <h2 className="font-serif text-2xl font-semibold">Day-by-Day Schedule</h2>
          {(itn.days || []).map((day: any, idx: number) => (
            <div key={day._id} className="card-editorial space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <span className="badge-terracotta">Day {day.dayNumber} · {day.date}</span>
                  <h3 className="mt-1 font-serif text-lg font-semibold uppercase text-espresso">
                    {day.city_id}
                  </h3>
                </div>
                <div className="flex items-center gap-1">
                  <button disabled={idx === 0} onClick={() => moveDay(day._id, idx)} className="rounded p-1 hover:bg-sand disabled:opacity-30">
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button disabled={idx === itn.days.length - 1} onClick={() => moveDay(day._id, idx + 2)} className="rounded p-1 hover:bg-sand disabled:opacity-30">
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button onClick={() => deleteDay(day._id)} className="rounded p-1 text-red-700 hover:bg-red-50">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              {day.notes && <p className="text-xs text-warm-muted">{day.notes}</p>}

              <div className="pt-2 space-y-1">
                {(itn.activities || [])
                  .filter((a: any) => a.dayId === day._id)
                  .map((a: any) => (
                    <div key={a._id} className="rounded-lg bg-sand/50 px-3 py-2 text-xs space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-espresso">{a.name}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-warm-muted">{formatMoney(a.cost, a.currency)}</span>
                          <label className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-olive-dark hover:underline">
                            <ImagePlus className="h-3.5 w-3.5" /> Photo
                            <input
                              type="file"
                              accept="image/jpeg,image/png"
                              className="hidden"
                              onChange={(e) => uploadActivityPhoto(a._id, e)}
                            />
                          </label>
                        </div>
                      </div>
                      {(a.images || []).length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {a.images.map((img: any) => (
                            <img
                              key={img.imageId || img.url}
                              src={img.url?.startsWith('http') ? img.url : `${API_BASE}${img.url}`}
                              alt={a.name}
                              className="h-10 w-14 rounded object-cover border border-sand-dark"
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-6 lg:col-span-5">
          <form onSubmit={addDay} className="card-editorial space-y-3">
            <h3 className="font-serif text-lg font-semibold">Add Day (ITN-05)</h3>
            <select className="input-field" value={newDayCity} onChange={(e) => setNewDayCity(e.target.value)}>
              {cities.map((c) => <option key={c.city_id} value={c.city_id}>{c.name} ({c.country_code})</option>)}
            </select>
            <input className="input-field" placeholder="Notes for this day" value={newDayNotes} onChange={(e) => setNewDayNotes(e.target.value)} />
            <button type="submit" className="btn-primary w-full"><Plus className="h-4 w-4" /> Add Day</button>
          </form>

          {(itn.days || []).length > 0 && (
            <>
              <form onSubmit={addActivity} className="card-editorial space-y-3">
                <h3 className="font-serif text-lg font-semibold">Add Activity (ITN-10)</h3>
                <select className="input-field" value={activityForm.dayId || itn.days[0]._id} onChange={(e) => setActivityForm({ ...activityForm, dayId: e.target.value })}>
                  {itn.days.map((d: any) => <option key={d._id} value={d._id}>Day {d.dayNumber} ({d.city_id})</option>)}
                </select>
                <input required className="input-field" placeholder="Activity name (e.g. Louvre Museum)" value={activityForm.name} onChange={(e) => setActivityForm({ ...activityForm, name: e.target.value })} />
                <div className="grid grid-cols-2 gap-2">
                  <input type="number" min={0} className="input-field" placeholder="Cost" value={activityForm.cost} onChange={(e) => setActivityForm({ ...activityForm, cost: Number(e.target.value) })} />
                  <select className="input-field" value={activityForm.currency} onChange={(e) => setActivityForm({ ...activityForm, currency: e.target.value })}>
                    {currencies.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <button type="submit" className="btn-secondary w-full">Add Activity</button>
              </form>

              <form onSubmit={addBudget} className="card-editorial space-y-3">
                <h3 className="font-serif text-lg font-semibold">Add Budget Entry (ITN-14)</h3>
                <select className="input-field" value={budgetForm.dayId || itn.days[0]._id} onChange={(e) => setBudgetForm({ ...budgetForm, dayId: e.target.value })}>
                  {itn.days.map((d: any) => <option key={d._id} value={d._id}>Day {d.dayNumber} ({d.city_id})</option>)}
                </select>
                <select className="input-field" value={budgetForm.category} onChange={(e) => setBudgetForm({ ...budgetForm, category: e.target.value })}>
                  <option value="food">Food</option>
                  <option value="accommodation">Accommodation</option>
                  <option value="local_transportation">Local Transportation</option>
                  <option value="activities">Activities</option>
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input type="number" min={0} className="input-field" value={budgetForm.amount} onChange={(e) => setBudgetForm({ ...budgetForm, amount: Number(e.target.value) })} />
                  <select className="input-field" value={budgetForm.currency} onChange={(e) => setBudgetForm({ ...budgetForm, currency: e.target.value })}>
                    {currencies.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <button type="submit" className="btn-outline w-full">Add Budget Item</button>
              </form>

              <form onSubmit={addTransportCost} className="card-editorial space-y-3">
                <h3 className="font-serif text-lg font-semibold">Add Intercity Transport Cost (ITN-16)</h3>
                <div className="grid grid-cols-2 gap-2">
                  <select className="input-field" value={transportForm.mode} onChange={(e) => setTransportForm({ ...transportForm, mode: e.target.value })}>
                    <option value="train">Train</option>
                    <option value="flight">Flight</option>
                    <option value="bus">Bus</option>
                    <option value="car">Car / Transfer</option>
                  </select>
                  <input type="number" min={1} className="input-field" placeholder="Day #" value={transportForm.dayNumber} onChange={(e) => setTransportForm({ ...transportForm, dayNumber: Number(e.target.value) })} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select className="input-field" value={transportForm.fromCity} onChange={(e) => setTransportForm({ ...transportForm, fromCity: e.target.value })}>
                    {cities.map((c) => <option key={c.city_id} value={c.city_id}>From: {c.name}</option>)}
                  </select>
                  <select className="input-field" value={transportForm.toCity} onChange={(e) => setTransportForm({ ...transportForm, toCity: e.target.value })}>
                    {cities.map((c) => <option key={c.city_id} value={c.city_id}>To: {c.name}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="number" min={0} className="input-field" value={transportForm.amount} onChange={(e) => setTransportForm({ ...transportForm, amount: Number(e.target.value) })} />
                  <select className="input-field" value={transportForm.currency} onChange={(e) => setTransportForm({ ...transportForm, currency: e.target.value })}>
                    {currencies.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <button type="submit" className="btn-outline w-full">Add Transport Cost</button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
