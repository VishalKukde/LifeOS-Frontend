'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { ErrorState } from '@/components/common/empty-state';
import { OrderSummary } from '@/components/payments/order-summary';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/lib/api';
import { MODULE_ROUTES } from '@/modules/module-catalogue/modules.api';
import { billingApi } from './billing.api';
import { useOrder } from './use-order';

const linkPrimary =
  'inline-flex min-h-11 items-center justify-center rounded-xl bg-indigo-600 px-5 text-sm font-medium text-white hover:bg-indigo-500';
const linkOutline =
  'inline-flex min-h-11 items-center justify-center rounded-xl border border-neutral-300 px-5 text-sm font-medium hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800';

type Outcome = 'success' | 'failure' | 'pending';

/**
 * Shows the outcome as the backend recorded it. The URL only says which order to look at;
 * it never decides whether access was granted.
 */
export function PaymentResult({ page }: { page: Outcome }) {
  const orderId = useSearchParams().get('order');
  const queryClient = useQueryClient();
  const [checking, setChecking] = useState(false);
  const { data: order, isLoading, error, refetch } = useOrder(orderId, {
    refetchWhile: (o) => page === 'pending' && (o.status === 'pending_payment' || o.status === 'created'),
  });

  if (!orderId) return <ErrorState message="No order was specified." />;
  if (isLoading) return <div className="mx-auto h-72 max-w-xl animate-pulse rounded-2xl bg-neutral-100 dark:bg-neutral-800" aria-busy="true" />;
  if (error || !order) {
    const missing = error instanceof ApiError && error.status === 404;
    return <ErrorState message={missing ? 'We could not find this order.' : 'We could not load this order.'} onRetry={missing ? undefined : () => void refetch()} />;
  }

  const checkStatus = async () => {
    setChecking(true);
    try {
      const fresh = await billingApi.reconcile(order.id);
      queryClient.setQueryData(['orders', order.id], fresh);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['me'] }),
        queryClient.invalidateQueries({ queryKey: ['module-access'] }),
      ]);
      toast.message(fresh.status === 'paid' ? 'Payment confirmed.' : 'Still waiting for confirmation.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not check the status.');
    } finally {
      setChecking(false);
    }
  };

  // What the backend says wins over which page the URL landed on.
  const state: Outcome =
    order.status === 'paid' ? 'success'
    : order.status === 'pending_payment' || order.status === 'created' ? (page === 'failure' ? 'failure' : 'pending')
    : 'failure';

  const first = order.items[0];
  const route = first ? MODULE_ROUTES[first.moduleSlug] : undefined;

  const view = {
    success: {
      Icon: CheckCircle2,
      tone: 'text-emerald-600',
      title: 'Payment successful',
      body: `${first?.moduleName ?? 'Your module'} is now unlocked on your account.`,
    },
    pending: {
      Icon: Clock,
      tone: 'text-amber-600',
      title: 'Payment is being confirmed',
      body: 'We have not received final confirmation yet. This page updates on its own. Do not pay again; if money was taken it will be matched to this order.',
    },
    failure: {
      Icon: XCircle,
      tone: 'text-red-600',
      title: order.status === 'refunded' ? 'This order was refunded' : 'Payment was not completed',
      body:
        order.status === 'refunded'
          ? 'The payment was refunded, so access to this module has been removed.'
          : order.payment?.failureDescription ?? 'No money has been taken for this order unless your bank says otherwise. You can try again.',
    },
  }[state];

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="rounded-2xl border border-neutral-200 p-8 text-center dark:border-neutral-800" role="status">
        <view.Icon className={`mx-auto size-12 ${view.tone}`} aria-hidden />
        <h1 className="mt-4 text-xl font-semibold">{view.title}</h1>
        <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">{view.body}</p>

        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          {state === 'success' && route && <Link href={route} className={linkPrimary}>Open {first?.moduleName}</Link>}
          {state === 'success' && <Link href={`/billing/${order.id}`} className={linkOutline}>View receipt</Link>}
          {state === 'pending' && <Button onClick={() => void checkStatus()} loading={checking}>Check status</Button>}
          {state === 'failure' && order.status !== 'refunded' && order.status !== 'cancelled' && (
            <Link href={`/checkout/${order.id}`} className={linkPrimary}>Try again</Link>
          )}
          <Link href="/billing" className={linkOutline}>Billing history</Link>
        </div>
      </div>

      <section className="rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800">
        <h2 className="mb-4 font-semibold">Order {order.receipt}</h2>
        <OrderSummary order={order} />
      </section>
    </div>
  );
}
