'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, Clock, CreditCard, CheckCircle2, Luggage, CalendarClock } from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';

function PolicyDetailsView({ policies, bookingType }: { policies: any; bookingType: 'flight' | 'hotel' }) {
  if (!policies || Object.keys(policies).length === 0) {
    return (
      <p className="text-xs text-warm-muted">
        Standard provider booking terms and cancellation rules apply.
      </p>
    );
  }

  const tiers: any[] = Array.isArray(policies.cancellationTiers)
    ? policies.cancellationTiers
    : Array.isArray(policies.cancellationPolicy)
      ? policies.cancellationPolicy
      : [];

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {bookingType === 'flight' && policies.baggagePolicy && (
        <div className="rounded-xl border border-sand-dark bg-ivory p-4 text-xs space-y-1.5">
          <div className="flex items-center gap-1.5 font-semibold text-espresso">
            <Luggage className="h-4 w-4 text-terracotta" /> Baggage Allowance
          </div>
          <p className="text-warm-muted">
            Included checked bags: <strong>{policies.baggagePolicy.includedCheckedBags ?? 1}</strong>{' '}
            ({policies.baggagePolicy.maxWeightKg ?? 23} kg max)
          </p>
          <p className="text-warm-muted">
            Extra bag fee: <strong>{formatMoney(policies.baggagePolicy.extraBagPrice ?? 35)}</strong> · Max{' '}
            {policies.baggagePolicy.maxExtraBagsPerPassenger ?? 2} extra bag(s) per passenger
          </p>
        </div>
      )}

      {bookingType === 'hotel' && (policies.checkInTime || policies.checkOutTime) && (
        <div className="rounded-xl border border-sand-dark bg-ivory p-4 text-xs space-y-1.5">
          <div className="flex items-center gap-1.5 font-semibold text-espresso">
            <CalendarClock className="h-4 w-4 text-olive" /> Check-in &amp; Check-out
          </div>
          <p className="text-warm-muted">
            Check-in from: <strong>{policies.checkInTime || '14:00'}</strong>
          </p>
          <p className="text-warm-muted">
            Check-out by: <strong>{policies.checkOutTime || '12:00'}</strong>
          </p>
        </div>
      )}

      <div className="rounded-xl border border-sand-dark bg-ivory p-4 text-xs space-y-1.5 sm:col-span-2">
        <div className="font-semibold text-espresso">Cancellation &amp; Refund Tiers</div>
        {tiers.length > 0 ? (
          <ul className="space-y-1 text-warm-muted">
            {tiers.map((t: any, idx: number) => (
              <li key={idx} className="flex items-center justify-between border-b border-sand pb-1 last:border-0">
                <span>
                  {t.hoursBeforeDeparture !== undefined
                    ? `Cancel >= ${t.hoursBeforeDeparture}h before departure`
                    : t.hoursBeforeCheckIn !== undefined
                      ? `Cancel >= ${t.hoursBeforeCheckIn}h before check-in`
                      : t.daysBeforeCheckIn !== undefined
                        ? `Cancel >= ${t.daysBeforeCheckIn} day(s) before check-in`
                        : t.label || `Tier ${idx + 1}`}
                </span>
                <strong className="text-olive-dark">{t.refundPercentage ?? t.refundPercent ?? 0}% refund</strong>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-warm-muted">
            {typeof policies.cancellationPolicy === 'string'
              ? policies.cancellationPolicy
              : 'Refund amount is calculated automatically according to provider cancellation tiers.'}
          </p>
        )}
      </div>
    </div>
  );
}

export function CheckoutClient({
  bookingType,
  bookingId,
  initialBooking,
  initialPolicies,
}: {
  bookingType: 'flight' | 'hotel';
  bookingId: string;
  initialBooking: any;
  initialPolicies: any;
}) {
  const [booking, setBooking] = useState(initialBooking);
  const [policyAccepted, setPolicyAccepted] = useState(
    Boolean(initialBooking?.policyAccepted),
  );
  const [checkboxChecked, setCheckboxChecked] = useState(
    Boolean(initialBooking?.policyAccepted),
  );
  const [payment, setPayment] = useState<any>(null);
  const [signatureInput, setSignatureInput] = useState('');
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!booking?.holdExpiresAt || booking.status !== 'Pending Payment') return;
    const tick = () => {
      const diff = Math.max(
        0,
        Math.floor((new Date(booking.holdExpiresAt).getTime() - Date.now()) / 1000),
      );
      setSecondsLeft(diff);
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [booking]);

  if (!booking) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center text-warm-muted">
        Booking not found or you are not authorized to view it.
      </div>
    );
  }

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  const handleAcceptPolicies = async () => {
    if (!checkboxChecked) {
      setErr('Please tick the policy acceptance box first (PAY-02).');
      return;
    }
    setErr('');
    setLoading(true);
    try {
      await apiFetch(`/api/bookings/${bookingType}/${bookingId}/accept-policies`, {
        method: 'POST',
        body: JSON.stringify({ accepted: true }),
      });
      setPolicyAccepted(true);
      setMsg('Provider policies accepted and timestamp recorded (PAY-02).');
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStartPayment = async () => {
    setErr('');
    setLoading(true);
    try {
      const res = await apiFetch<any>('/api/payments', {
        method: 'POST',
        body: JSON.stringify({ bookingType, bookingId }),
      });
      setPayment(res.payment);
      setMsg(
        `Stripe PaymentIntent created (${res.payment.stripePaymentIntentId}). Click "Complete Test Payment" below to confirm your booking.`,
      );
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInstantTestPay = async () => {
    if (!payment?._id) return;
    setErr('');
    setLoading(true);
    try {
      const res = await apiFetch<any>(`/api/payments/${payment._id}/confirm-test`, {
        method: 'POST',
      });
      setBooking((prev: any) => ({ ...prev, status: 'Confirmed' }));
      setMsg(res.message || 'Test payment confirmed and booking finalized!');
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payment || !signatureInput.trim()) return;
    setErr('');
    setLoading(true);
    try {
      const res = await apiFetch<any>('/api/payments/webhook', {
        method: 'POST',
        headers: { 'stripe-signature': signatureInput.trim() },
        body: JSON.stringify({
          type: 'payment_intent.succeeded',
          paymentIntentId: payment.stripePaymentIntentId,
        }),
      });
      setBooking((prev: any) => ({ ...prev, status: 'Confirmed' }));
      setMsg(res.message);
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="badge-terracotta">Stripe Test Mode Checkout (PAY-01, PAY-02)</span>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-espresso">
            Complete Booking {booking.bookingReference}
          </h1>
        </div>
        {booking.status === 'Pending Payment' && (
          <div className="flex items-center gap-2 rounded-xl border border-terracotta/30 bg-terracotta/10 px-4 py-2 text-sm font-semibold text-terracotta-dark">
            <Clock className="h-4 w-4" />
            Hold expires in {mins}:{secs.toString().padStart(2, '0')}
          </div>
        )}
      </div>

      {err && <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{err}</div>}
      {msg && <div className="mt-4 rounded-xl bg-olive/10 p-3 text-sm text-olive-dark">{msg}</div>}

      {booking.status === 'Confirmed' ? (
        <div className="mt-8 card-editorial border-olive/30 bg-olive/5 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-olive" />
          <h2 className="mt-3 font-serif text-2xl font-semibold text-espresso">
            Booking Confirmed!
          </h2>
          <p className="mt-1 text-sm text-warm-muted">
            Reference <strong>{booking.bookingReference}</strong> is now confirmed and paid.
          </p>
          <Link href="/bookings" className="btn-primary mt-6 inline-flex">
            Go to My Trips &amp; E-Ticket
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {/* Summary */}
          <div className="card-editorial flex items-center justify-between">
            <div>
              <p className="text-xs uppercase text-warm-muted">{bookingType} reservation</p>
              <p className="font-serif text-xl font-semibold text-espresso">
                {initialPolicies?.providerName || 'Travel Provider'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs uppercase text-warm-muted">Amount Due</p>
              <p className="font-serif text-3xl font-semibold text-terracotta">
                {formatMoney(booking.totalAmount, booking.currency)}
              </p>
            </div>
          </div>

          {/* Step 1: Mandatory Provider Policy Acceptance (PAY-02) */}
          <div className="card-editorial space-y-4">
            <h2 className="flex items-center gap-2 font-serif text-xl font-semibold">
              <ShieldCheck className="h-5 w-5 text-olive" /> 1. Review &amp; Accept Provider Policies (PAY-02)
            </h2>
            <PolicyDetailsView policies={initialPolicies?.policies} bookingType={bookingType} />
            <label className="flex items-center gap-2.5 text-sm text-espresso">
              <input
                type="checkbox"
                checked={checkboxChecked}
                disabled={policyAccepted}
                onChange={(e) => setCheckboxChecked(e.target.checked)}
                className="h-4 w-4 accent-terracotta"
              />
              <span>I have read and accept the provider&apos;s cancellation and baggage/stay policies.</span>
            </label>
            {!policyAccepted && (
              <button onClick={handleAcceptPolicies} disabled={loading} className="btn-secondary">
                Accept Policies &amp; Record Timestamp
              </button>
            )}
          </div>

          {/* Step 2: Stripe PaymentIntent */}
          <div className="card-editorial space-y-4">
            <h2 className="flex items-center gap-2 font-serif text-xl font-semibold">
              <CreditCard className="h-5 w-5 text-terracotta" /> 2. Stripe Test Mode Payment (PAY-01)
            </h2>
            <p className="text-xs text-warm-muted">
              No raw card numbers are ever stored on our backend. Payment confirmation runs the atomic inventory transition and notification pipeline.
            </p>
            {!payment ? (
              <button
                onClick={handleStartPayment}
                disabled={!policyAccepted || loading || secondsLeft === 0}
                className="btn-primary"
              >
                {loading ? 'Creating PaymentIntent...' : 'Proceed to Payment'}
              </button>
            ) : (
              <div className="space-y-4 rounded-xl bg-sand/60 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-mono text-espresso">
                      PaymentIntent: <strong>{payment.stripePaymentIntentId}</strong>
                    </p>
                    <p className="text-xs text-warm-muted">
                      Test mode active — confirm instantly below without leaving the browser.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleInstantTestPay}
                    disabled={loading || secondsLeft === 0}
                    className="btn-primary"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {loading ? 'Confirming...' : `Pay ${formatMoney(booking.totalAmount, booking.currency)} (Test Mode)`}
                  </button>
                </div>

                <details className="rounded-lg border border-sand-dark bg-ivory p-3 text-xs">
                  <summary className="cursor-pointer font-medium text-warm-muted">
                    Advanced: Verify Signed Stripe Webhook Manually (CLI)
                  </summary>
                  <form onSubmit={handleVerifyWebhook} className="mt-3 space-y-2">
                    <p className="text-warm-muted">
                      Or run <code className="rounded bg-sand px-1.5 py-0.5">npm run webhook:sign {payment.stripePaymentIntentId}</code> in the backend terminal and paste the signature below:
                    </p>
                    <input
                      required
                      className="input-field font-mono text-xs"
                      placeholder="t=...,v1=..."
                      value={signatureInput}
                      onChange={(e) => setSignatureInput(e.target.value)}
                    />
                    <button type="submit" disabled={loading} className="btn-outline text-xs">
                      Verify Signed Webhook
                    </button>
                  </form>
                </details>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
