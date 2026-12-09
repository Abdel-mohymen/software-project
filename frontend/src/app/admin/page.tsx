import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ShieldAlert } from 'lucide-react';
import { serverFetchAuth } from '@/lib/server-api';
import { AdminDashboardClient } from './AdminDashboardClient';

export const dynamic = 'force-dynamic'; // Section 9: Admin Dashboard = Dynamic SSR

export default async function AdminDashboardPage() {
  const me = await serverFetchAuth<any>('/api/auth/me');
  if (!me) {
    redirect('/login?next=/admin');
  }
  if (me.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="card-editorial space-y-4">
          <ShieldAlert className="mx-auto h-12 w-12 text-terracotta" />
          <h1 className="font-serif text-3xl font-semibold text-espresso">403 — Access Denied</h1>
          <p className="text-sm text-warm-muted">
            You are signed in as <strong>{me.role}</strong>. Administrator privileges are required to view this dashboard.
          </p>
          <Link href="/" className="btn-primary inline-flex">
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  const [accountsRes, reportsRes, auditRes, bookingsRes, airlinesRes] =
    await Promise.all([
      serverFetchAuth<{ data: any[] }>('/api/admin/accounts?limit=20'),
      serverFetchAuth<{ data: any[] }>('/api/admin/reports?status=all&limit=20'),
      serverFetchAuth<{ data: any[] }>('/api/admin/audit-logs?limit=20'),
      serverFetchAuth<{ data: any[] }>('/api/admin/bookings?limit=20'),
      serverFetchAuth<any[]>('/api/airlines'),
    ]);

  return (
    <AdminDashboardClient
      initialAccounts={accountsRes?.data || []}
      initialReports={reportsRes?.data || []}
      initialAuditLogs={auditRes?.data || []}
      initialBookings={bookingsRes?.data || []}
      initialAirlines={Array.isArray(airlinesRes) ? airlinesRes : []}
    />
  );
}
