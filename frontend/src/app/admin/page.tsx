import React from 'react';
import { serverFetchAuth } from '@/lib/server-api';
import { AdminDashboardClient } from './AdminDashboardClient';

export const dynamic = 'force-dynamic'; // Section 9: Admin Dashboard = Dynamic SSR

export default async function AdminDashboardPage() {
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
