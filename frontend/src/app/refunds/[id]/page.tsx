import React from 'react';
import Link from 'next/link';
import { serverFetchAuth } from '@/lib/server-api';
import { formatMoney } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default async function RefundDetailPage({ params }: { params: { id: string } }) {
  const refund = await serverFetchAuth<any>(`/api/refunds/${params.id}`);

  if (!refund) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center text-warm-muted">
        Refund record not found.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <div className="card-editorial space-y-3">
        <span className="badge-olive">Refund Status (PAY-03)</span>
        <h1 className="font-serif text-2xl font-semibold text-espresso">
          {formatMoney(refund.amount, refund.currency)} ({refund.refundPercentage}%)
        </h1>
        <p className="text-sm text-warm-muted">Status: <strong>{refund.status}</strong></p>
        <p className="text-xs text-warm-muted">Stripe Refund ID: <code>{refund.stripeRefundId}</code></p>
        <p className="text-xs text-warm-muted">Reason: {refund.reason}</p>
        <Link href="/bookings" className="btn-outline inline-flex mt-3">Back to My Bookings</Link>
      </div>
    </div>
  );
}
