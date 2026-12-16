'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { EmptyState, ErrorState } from '@/components/common/empty-state';
import { OrderStatusBadge } from '@/components/payments/order-summary';
import { formatMoney } from '@/lib/format';
import { billingApi } from './billing.api';

const date = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export function BillingHistory() {
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ['orders'], queryFn: billingApi.listOrders });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Billing</h1>
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">Your purchases and payment status.</p>
      </div>

      {isLoading && <div className="h-40 animate-pulse rounded-2xl bg-neutral-100 dark:bg-neutral-800" aria-busy="true" />}
      {error && <ErrorState message="We could not load your orders." onRetry={() => void refetch()} />}
      {data && data.length === 0 && (
        <EmptyState
          title="No purchases yet"
          description="When you buy a module, the order and receipt will appear here."
          action={
            <Link href="/modules" className="inline-flex min-h-11 items-center rounded-xl bg-indigo-600 px-5 text-sm font-medium text-white hover:bg-indigo-500">
              Browse modules
            </Link>
          }
        />
      )}
      {data && data.length > 0 && (
        <ul className="divide-y divide-neutral-100 overflow-hidden rounded-2xl border border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
          {data.map((o) => (
            <li key={o.id}>
              <Link
                href={`/billing/${o.id}`}
                className="flex flex-col gap-2 px-4 py-4 hover:bg-neutral-50 sm:flex-row sm:items-center sm:justify-between dark:hover:bg-neutral-900"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{o.items.map((i) => i.moduleName).join(', ')}</p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {o.receipt} · {date(o.createdAt)}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span className="tabular-nums">{formatMoney(o.totalAmount, o.currency)}</span>
                  <OrderStatusBadge status={o.status} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
