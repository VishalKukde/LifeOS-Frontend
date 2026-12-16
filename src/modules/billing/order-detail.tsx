'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { ErrorState } from '@/components/common/empty-state';
import { OrderStatusBadge, OrderSummary } from '@/components/payments/order-summary';
import { ApiError } from '@/lib/api';
import { formatMoney } from '@/lib/format';
import { useOrder } from './use-order';

const dateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-1.5 text-sm">
      <dt className="text-neutral-500 dark:text-neutral-400">{label}</dt>
      <dd className="min-w-0 break-all text-right">{children}</dd>
    </div>
  );
}

export function OrderDetail({ orderId }: { orderId: string }) {
  const { data: order, isLoading, error, refetch } = useOrder(orderId);

  if (isLoading) return <div className="h-72 animate-pulse rounded-2xl bg-neutral-100 dark:bg-neutral-800" aria-busy="true" />;
  if (error || !order) {
    const missing = error instanceof ApiError && error.status === 404;
    return <ErrorState message={missing ? 'We could not find this order.' : 'We could not load this order.'} onRetry={missing ? undefined : () => void refetch()} />;
  }

  const p = order.payment;
  const payable = order.status === 'created' || order.status === 'pending_payment' || order.status === 'failed';

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/billing" className="inline-flex items-center gap-1.5 text-sm text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white">
        <ArrowLeft className="size-4" aria-hidden /> Billing
      </Link>

      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Order {order.receipt}</h1>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">Placed {dateTime(order.createdAt)} · {order.businessName}</p>
        </div>
        <OrderStatusBadge status={order.status} />
      </header>

      <section className="rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800">
        <h2 className="mb-4 font-semibold">Summary</h2>
        <OrderSummary order={order} />
      </section>

      {p && (
        <section className="rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800">
          <h2 className="mb-2 font-semibold">Payment</h2>
          <dl>
            <Field label="Payment ID">{p.gatewayPaymentId}</Field>
            <Field label="Status">{p.status}</Field>
            <Field label="Amount">{formatMoney(p.amount, p.currency)}</Field>
            {p.method && <Field label="Method">{p.method}</Field>}
            {order.paidAt && <Field label="Paid on">{dateTime(order.paidAt)}</Field>}
            {p.refundedAmount > 0 && <Field label="Refunded">{formatMoney(p.refundedAmount, p.currency)}</Field>}
            {p.failureDescription && <Field label="Reason">{p.failureDescription}</Field>}
          </dl>
        </section>
      )}

      <p className="text-sm text-neutral-500 dark:text-neutral-400">{order.refundPolicy ?? 'Refund and cancellation terms have not been published yet.'}</p>

      {payable && (
        <Link
          href={`/checkout/${order.id}`}
          className="inline-flex min-h-11 items-center rounded-xl bg-indigo-600 px-5 text-sm font-medium text-white hover:bg-indigo-500"
        >
          Complete payment
        </Link>
      )}
    </div>
  );
}
