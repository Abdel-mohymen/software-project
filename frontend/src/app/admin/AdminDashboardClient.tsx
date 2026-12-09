'use client';

import React, { useState } from 'react';
import { Shield, Users, Flag, FileText, Briefcase, PlusCircle, Building2, BarChart3, Trash2 } from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';

interface Props {
  initialAccounts: any[];
  initialReports: any[];
  initialAuditLogs: any[];
  initialBookings: any[];
  initialAirlines: any[];
}

export function AdminDashboardClient({
  initialAccounts,
  initialReports,
  initialAuditLogs,
  initialBookings,
  initialAirlines,
}: Props) {
  const [tab, setTab] = useState<'accounts' | 'providers' | 'bookings' | 'reports' | 'audit' | 'analytics'>('accounts');
  const [analytics, setAnalytics] = useState<any>(null);
  const [deleteTarget, setDeleteTarget] = useState({ type: 'post', id: '', action: 'delete' });
  const [accounts, setAccounts] = useState(initialAccounts);
  const [reports, setReports] = useState(initialReports);
  const [auditLogs, setAuditLogs] = useState(initialAuditLogs);
  const [bookings, setBookings] = useState(initialBookings);
  const [airlines, setAirlines] = useState(initialAirlines);
  const [search, setSearch] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  // Create Airline / Hotel / Moderator state
  const [modForm, setModForm] = useState({
    name: '',
    email: '',
    role: 'airline_moderator',
    providerId: '',
    temporaryPassword: '',
  });
  const [airlineForm, setAirlineForm] = useState({ name: '', code: '' });
  const [hotelForm, setHotelForm] = useState({
    name: '',
    address: '',
    city_id: 'cairo',
    country_code: 'EG',
    starClass: 5,
  });

  const refreshAccounts = async (q = search) => {
    const res = await apiFetch<{ data: any[] }>(
      `/api/admin/accounts?limit=25${q ? `&search=${encodeURIComponent(q)}` : ''}`,
    );
    setAccounts(res.data || []);
  };

  const toggleSuspend = async (id: string, currentlySuspended: boolean) => {
    setErr('');
    setMsg('');
    try {
      const action = currentlySuspended ? 'reactivate' : 'suspend';
      await apiFetch(`/api/admin/accounts/${id}/${action}`, { method: 'PATCH' });
      setMsg(`Account ${action}d.`);
      await refreshAccounts();
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const handleResetPassword = async (id: string) => {
    const temp = window.prompt('Enter temporary password (min 8 chars, letter + digit):', 'TempReset123');
    if (!temp) return;
    try {
      await apiFetch(`/api/admin/users/${id}/reset-password`, {
        method: 'POST',
        body: JSON.stringify({ temporaryPassword: temp }),
      });
      setMsg('Temporary password set; user must change it on next login (ACC-07a).');
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const handleCreateModerator = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      await apiFetch('/api/admin/moderators', {
        method: 'POST',
        body: JSON.stringify(modForm),
      });
      setMsg('Moderator created successfully (ACC-13).');
      setModForm({ name: '', email: '', role: 'airline_moderator', providerId: '', temporaryPassword: '' });
      await refreshAccounts();
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const handleCreateAirline = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    try {
      const created = await apiFetch('/api/airlines', {
        method: 'POST',
        body: JSON.stringify(airlineForm),
      });
      setAirlines((prev) => [created, ...prev]);
      setAirlineForm({ name: '', code: '' });
      setMsg(`Airline created! ID: ${created._id}`);
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const handleCreateHotel = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    try {
      const created = await apiFetch('/api/hotels', {
        method: 'POST',
        body: JSON.stringify(hotelForm),
      });
      setMsg(`Hotel created! ID: ${created._id}`);
      setHotelForm({ name: '', address: '', city_id: 'cairo', country_code: 'EG', starClass: 5 });
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const toggleProvider = async (type: 'airline' | 'hotel', id: string, isActive: boolean) => {
    try {
      const action = isActive ? 'deactivate' : 'reactivate';
      await apiFetch(`/api/admin/providers/${type}/${id}/${action}`, { method: 'PATCH' });
      setMsg(`${type} ${action}d (ACC-15).`);
      if (type === 'airline') {
        const list = await apiFetch<any[]>('/api/airlines');
        setAirlines(list || []);
      }
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const loadAnalytics = async () => {
    setErr('');
    try {
      const res = await apiFetch<any>('/api/admin/analytics');
      setAnalytics(res);
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const handleDirectContentDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deleteTarget.id.trim()) return;
    setErr('');
    setMsg('');
    try {
      await apiFetch(`/api/admin/content/${deleteTarget.type}/${deleteTarget.id.trim()}?mode=${deleteTarget.action}`, {
        method: 'DELETE',
      });
      setMsg(`Content ${deleteTarget.type}/${deleteTarget.id.trim()} marked as ${deleteTarget.action} (GEN-10).`);
      setDeleteTarget({ ...deleteTarget, id: '' });
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const resolveReport = async (id: string, action: 'dismiss' | 'hide' | 'delete') => {
    try {
      await apiFetch(`/api/admin/reports/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ action }),
      });
      setMsg(`Report resolved with action: ${action} (GEN-10).`);
      const res = await apiFetch<{ data: any[] }>('/api/admin/reports?status=all&limit=20');
      setReports(res.data || []);
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const loadAudit = async () => {
    const res = await apiFetch<{ data: any[] }>('/api/admin/audit-logs?limit=30');
    setAuditLogs(res.data || []);
  };

  const loadBookings = async () => {
    const res = await apiFetch<{ data: any[] }>('/api/admin/bookings?limit=30');
    setBookings(res.data || []);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="badge-olive"><Shield className="mr-1 h-3.5 w-3.5" /> Administrator Console</span>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-espresso">
            Platform Governance &amp; Moderation
          </h1>
        </div>
      </div>

      {err && <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{err}</div>}
      {msg && <div className="mt-4 rounded-xl bg-olive/10 p-3 text-sm text-olive-dark">{msg}</div>}

      <div className="mt-6 flex flex-wrap gap-2 border-b border-sand-dark pb-3">
        {[
          { key: 'accounts', label: 'Accounts & Moderators', icon: Users },
          { key: 'providers', label: 'Airlines & Hotels', icon: Building2 },
          { key: 'bookings', label: 'All Bookings', icon: Briefcase },
          { key: 'reports', label: 'Content Reports', icon: Flag },
          { key: 'audit', label: 'Audit Logs', icon: FileText },
          { key: 'analytics', label: 'Analytics', icon: BarChart3 },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => {
                setTab(t.key as any);
                if (t.key === 'audit') loadAudit();
                if (t.key === 'bookings') loadBookings();
                if (t.key === 'analytics') loadAnalytics();
              }}
              className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition ${
                tab === t.key
                  ? 'bg-espresso text-ivory'
                  : 'bg-sand/70 text-espresso hover:bg-sand'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'accounts' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="card-editorial lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-xl font-semibold">Platform Accounts</h2>
              <div className="flex gap-2">
                <input
                  className="input-field max-w-[220px]"
                  placeholder="Search name or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <button onClick={() => refreshAccounts(search)} className="btn-secondary">
                  Search
                </button>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-sand-dark text-xs uppercase text-warm-muted">
                  <tr>
                    <th className="py-2">User</th>
                    <th className="py-2">Role</th>
                    <th className="py-2">Status</th>
                    <th className="py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand">
                  {accounts.map((acc) => (
                    <tr key={acc._id}>
                      <td className="py-3">
                        <div className="font-medium text-espresso">{acc.name}</div>
                        <div className="text-xs text-warm-muted">{acc.email}</div>
                      </td>
                      <td className="py-3"><span className="badge-sand">{acc.role}</span></td>
                      <td className="py-3">
                        <span className={acc.status === 'active' ? 'badge-olive' : 'badge-terracotta'}>
                          {acc.status}
                        </span>
                      </td>
                      <td className="py-3 text-right space-x-2">
                        {acc.role !== 'admin' && (
                          <button
                            onClick={() => toggleSuspend(acc._id, acc.status === 'suspended')}
                            className="text-xs font-medium text-terracotta hover:underline"
                          >
                            {acc.status === 'suspended' ? 'Reactivate' : 'Suspend'}
                          </button>
                        )}
                        <button
                          onClick={() => handleResetPassword(acc._id)}
                          className="text-xs font-medium text-olive hover:underline"
                        >
                          Reset PW
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <form onSubmit={handleCreateModerator} className="card-editorial space-y-3 lg:col-span-4">
            <h2 className="flex items-center gap-2 font-serif text-lg font-semibold">
              <PlusCircle className="h-5 w-5 text-terracotta" /> Create Moderator (ACC-13)
            </h2>
            <input className="input-field" placeholder="Moderator Name" required value={modForm.name} onChange={(e) => setModForm({ ...modForm, name: e.target.value })} />
            <input className="input-field" type="email" placeholder="Moderator Email" required value={modForm.email} onChange={(e) => setModForm({ ...modForm, email: e.target.value })} />
            <select className="input-field" value={modForm.role} onChange={(e) => setModForm({ ...modForm, role: e.target.value })}>
              <option value="airline_moderator">Airline Moderator</option>
              <option value="hotel_moderator">Hotel Moderator</option>
            </select>
            <input className="input-field" placeholder="Assigned Provider ObjectId" required value={modForm.providerId} onChange={(e) => setModForm({ ...modForm, providerId: e.target.value })} />
            <input className="input-field" placeholder="Temporary Password" required value={modForm.temporaryPassword} onChange={(e) => setModForm({ ...modForm, temporaryPassword: e.target.value })} />
            <button type="submit" className="btn-primary w-full">Create Moderator</button>
          </form>
        </div>
      )}

      {tab === 'providers' && (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="card-editorial">
            <h2 className="font-serif text-xl font-semibold">Create Airline (FLT-01)</h2>
            <form onSubmit={handleCreateAirline} className="mt-4 flex gap-2">
              <input className="input-field" placeholder="Name (e.g. EgyptAir)" required value={airlineForm.name} onChange={(e) => setAirlineForm({ ...airlineForm, name: e.target.value })} />
              <input className="input-field w-28" placeholder="Code (MS)" required value={airlineForm.code} onChange={(e) => setAirlineForm({ ...airlineForm, code: e.target.value })} />
              <button type="submit" className="btn-primary shrink-0">Add</button>
            </form>
            <div className="mt-4 space-y-2">
              {airlines.map((a) => (
                <div key={a._id} className="flex items-center justify-between rounded-xl bg-sand/60 px-3 py-2 text-sm">
                  <div>
                    <span className="font-semibold">{a.name} ({a.code})</span>
                    <div className="text-[11px] text-warm-muted">ID: {a._id}</div>
                  </div>
                  <button
                    onClick={() => toggleProvider('airline', a._id, a.isActive)}
                    className="text-xs font-medium text-terracotta hover:underline"
                  >
                    {a.isActive ? 'Deactivate' : 'Reactivate'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="card-editorial">
            <h2 className="font-serif text-xl font-semibold">Create Hotel (HTL-01)</h2>
            <form onSubmit={handleCreateHotel} className="mt-4 space-y-3">
              <input className="input-field" placeholder="Hotel Name" required value={hotelForm.name} onChange={(e) => setHotelForm({ ...hotelForm, name: e.target.value })} />
              <input className="input-field" placeholder="Address" required value={hotelForm.address} onChange={(e) => setHotelForm({ ...hotelForm, address: e.target.value })} />
              <div className="grid grid-cols-3 gap-2">
                <input className="input-field" placeholder="city_id (cairo)" required value={hotelForm.city_id} onChange={(e) => setHotelForm({ ...hotelForm, city_id: e.target.value })} />
                <input className="input-field" placeholder="country (EG)" required value={hotelForm.country_code} onChange={(e) => setHotelForm({ ...hotelForm, country_code: e.target.value })} />
                <input className="input-field" type="number" min={1} max={5} value={hotelForm.starClass} onChange={(e) => setHotelForm({ ...hotelForm, starClass: Number(e.target.value) })} />
              </div>
              <button type="submit" className="btn-secondary w-full">Add Hotel</button>
            </form>
          </div>
        </div>
      )}

      {tab === 'bookings' && (
        <div className="mt-6 card-editorial overflow-x-auto">
          <h2 className="font-serif text-xl font-semibold">Platform Bookings (ACC-17)</h2>
          <table className="mt-4 w-full text-left text-sm">
            <thead className="border-b border-sand-dark text-xs uppercase text-warm-muted">
              <tr>
                <th className="py-2">Reference</th>
                <th className="py-2">Type</th>
                <th className="py-2">Amount</th>
                <th className="py-2">Status</th>
                <th className="py-2">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand">
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td className="py-2.5 font-mono text-xs">{b.bookingReference}</td>
                  <td className="py-2.5 capitalize">{b.bookingType}</td>
                  <td className="py-2.5">{formatMoney(b.totalAmount, b.currency)}</td>
                  <td className="py-2.5"><span className="badge-sand">{b.status}</span></td>
                  <td className="py-2.5 text-xs text-warm-muted">{new Date(b.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'reports' && (
        <div className="mt-6 space-y-4">
          <form onSubmit={handleDirectContentDelete} className="card-editorial flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[140px]">
              <label className="text-xs text-warm-muted">Content Type</label>
              <select
                className="input-field"
                value={deleteTarget.type}
                onChange={(e) => setDeleteTarget({ ...deleteTarget, type: e.target.value })}
              >
                <option value="post">Blog Post</option>
                <option value="comment">Comment</option>
                <option value="review">Hotel Review</option>
                <option value="itinerary">Public Itinerary</option>
              </select>
            </div>
            <div className="flex-[2] min-w-[200px]">
              <label className="text-xs text-warm-muted">Target ObjectId (Direct Moderation · GEN-10)</label>
              <input
                required
                className="input-field"
                placeholder="Paste content ObjectId..."
                value={deleteTarget.id}
                onChange={(e) => setDeleteTarget({ ...deleteTarget, id: e.target.value })}
              />
            </div>
            <div className="min-w-[120px]">
              <label className="text-xs text-warm-muted">Action</label>
              <select
                className="input-field"
                value={deleteTarget.action}
                onChange={(e) => setDeleteTarget({ ...deleteTarget, action: e.target.value })}
              >
                <option value="hide">Hide</option>
                <option value="delete">Delete</option>
              </select>
            </div>
            <button type="submit" className={deleteTarget.action === 'delete' ? 'btn-danger' : 'btn-secondary'}>
              <Trash2 className="h-4 w-4" /> {deleteTarget.action === 'delete' ? 'Delete Content' : 'Hide Content'}
            </button>
          </form>
          {reports.length === 0 ? (
            <div className="card-editorial text-center text-sm text-warm-muted">No reports submitted.</div>
          ) : (
            reports.map((r) => (
              <div key={r._id} className="card-editorial flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="badge-terracotta">{r.targetType}</span>{' '}
                  <span className="badge-sand">{r.status}</span>
                  <p className="mt-2 text-sm font-medium text-espresso">{r.reason}</p>
                  <p className="text-xs text-warm-muted">Target ID: {r.targetId}</p>
                </div>
                {r.status === 'open' && (
                  <div className="flex gap-2">
                    <button onClick={() => resolveReport(r._id, 'dismiss')} className="btn-outline">Dismiss</button>
                    <button onClick={() => resolveReport(r._id, 'hide')} className="btn-secondary">Hide</button>
                    <button onClick={() => resolveReport(r._id, 'delete')} className="btn-danger">Delete</button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'audit' && (
        <div className="mt-6 card-editorial overflow-x-auto">
          <h2 className="font-serif text-xl font-semibold">Administrative Audit Logs (GEN-07)</h2>
          <table className="mt-4 w-full text-left text-sm">
            <thead className="border-b border-sand-dark text-xs uppercase text-warm-muted">
              <tr>
                <th className="py-2">Action</th>
                <th className="py-2">Target</th>
                <th className="py-2">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand">
              {auditLogs.map((log) => (
                <tr key={log._id}>
                  <td className="py-2.5 font-medium text-espresso">{log.action}</td>
                  <td className="py-2.5 text-xs text-warm-muted">{log.targetType} · {log.targetId}</td>
                  <td className="py-2.5 text-xs text-warm-muted">{new Date(log.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {tab === 'analytics' && (
        <div className="mt-6 space-y-6">
          <div className="card-editorial">
            <h2 className="font-serif text-xl font-semibold">Bookings &amp; Revenue by Provider (BON-01)</h2>
            {!analytics ? (
              <p className="mt-3 text-sm text-warm-muted">Loading analytics...</p>
            ) : (
              <div className="mt-4 grid gap-6 md:grid-cols-2">
                <div>
                  <h3 className="text-sm font-semibold uppercase text-terracotta">Airlines</h3>
                  <div className="mt-2 space-y-2">
                    {(analytics.airlines || analytics.flights || []).length === 0 ? (
                      <p className="text-xs text-warm-muted">No confirmed flight revenue yet.</p>
                    ) : (
                      (analytics.airlines || analytics.flights || []).map((row: any, i: number) => (
                        <div key={i} className="flex items-center justify-between rounded-xl bg-sand/60 px-3 py-2 text-xs">
                          <span className="font-medium text-espresso">{row.providerName || row._id || 'Airline'}</span>
                          <span>{row.bookingCount} booking(s) · <strong>{formatMoney(row.totalRevenue)}</strong></span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-semibold uppercase text-olive">Hotels</h3>
                  <div className="mt-2 space-y-2">
                    {(analytics.hotels || []).length === 0 ? (
                      <p className="text-xs text-warm-muted">No confirmed hotel revenue yet.</p>
                    ) : (
                      (analytics.hotels || []).map((row: any, i: number) => (
                        <div key={i} className="flex items-center justify-between rounded-xl bg-sand/60 px-3 py-2 text-xs">
                          <span className="font-medium text-espresso">{row.providerName || row._id || 'Hotel'}</span>
                          <span>{row.bookingCount} booking(s) · <strong>{formatMoney(row.totalRevenue)}</strong></span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
