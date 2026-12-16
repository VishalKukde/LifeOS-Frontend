'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { ErrorState } from '@/components/common/empty-state';
import { OrderSummary } from '@/components/payments/order-summary';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/lib/api';
import { loadRazorpay, openRazorpay } from '@/lib/razorpay';
import { useAuth } from '@/providers/auth-provider';
import { billingApi, type Order } from './billing.api';
import { useOrder } from './use-order';

type Phase = 'review' | 'processing' | 'cancelled';
const PAYABLE = ['created', 'pending_payment', 'failed'];

export function CheckoutView({ orderId }: { orderId: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { data: order, isLoading, error, refetch } = useOrder(orderId);
  const [phase, setPhase] = useState<Phase>('review');

  if (isLoading) return <div className="h-72 animate-pulse rounded-2xl bg-neutral-100 dark:bg-neutral-800" aria-busy="true" />;
  if (error || !order) {
    const missing = error instanceof ApiError && error.status === 404;
    return <ErrorState message={missing ? 'We could not find this order.' : 'We could not load this order.'} onRetry={missing ? undefined : () => void refetch()} />;
  }

  if (order.status === 'paid') {
    router.replace(`/payment/success?order=${order.id}`);
    return null;
  }
  if (!PAYABLE.includes(order.status)) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-neutral-200 p-8 text-center dark:border-neutral-800">
        <h1 className="text-lg font-semibold">This order can no longer be paid</h1>
        <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">Start a new purchase from the module page.</p>
        <Link href="/modules" className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-indigo-600 px-5 text-sm font-medium text-white hover:bg-indigo-500">
          Browse modules
        </Link>
      </div>
    );
  }

  const finish = async (result: Order | null, failure?: string) => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['orders'] }),
      queryClient.invalidateQueries({ queryKey: ['me'] }),
      queryClient.invalidateQueries({ queryKey: ['module-access'] }),
    ]);
    const status = result?.status;
    const params = new URLSearchParams({ order: orderId });
    if (status === 'paid') router.replace(`/payment/success?${params}`);
    else if (status === 'failed' || failure) router.replace(`/payment/failure?${params}`);
    else router.replace(`/payment/pending?${params}`);
  };

  const pay = async () => {
    setPhase('processing');
    try {
      const details = await billingApi.startPayment(orderId);
      await loadRazorpay();
      openRazorpay(
        {
          key: details.keyId,
          amount: details.amount,
          currency: details.currency,
          order_id: details.razorpayOrderId,
          name: details.name,
          description: details.description,
          prefill: details.prefill,
          theme: { color: '#4f46e5' },
          // The browser callback is only a hint. The backend verifies it before anything is unlocked.
          handler: async (response) => {
            try {
              await finish(await billingApi.verify(response));
            } catch (err) {
              if (err instanceof ApiError && err.code === 'INVALID_SIGNATURE') await finish(null, 'invalid');
              else await finish(null); // could not confirm; the webhook or a status check will settle it
            }
          },
          modal: { ondismiss: () => setPhase('cancelled') },
        },
        (description) => void finish(null, description ?? 'failed'),
      );
    } catch (err) {
      setPhase('review');
      toast.error(err instanceof ApiError || err instanceof Error ? err.message : 'Could not start the payment.');
    }
  };

  const processing = phase === 'processing';

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Review your order</h1>
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">Check the details below, then continue to secure payment.</p>
      </div>

      {phase === 'cancelled' && (
        <p role="status" className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-200">
          Payment was cancelled. You have not been charged. You can try again when you are ready.
        </p>
      )}

      <div className="grid gap-6 md:grid-cols-5">
        <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm md:col-span-3 dark:border-neutral-800 dark:bg-neutral-900">
          <h2 className="mb-4 font-semibold">Order summary</h2>
          <OrderSummary order={order} />
        </section>

        <div className="space-y-6 md:col-span-2">
          <section className="rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800">
            <h2 className="font-semibold">Billing to</h2>
            <p className="mt-2 text-sm">{user?.name}</p>
            <p className="break-all text-sm text-neutral-500 dark:text-neutral-400">{user?.email}</p>
          </section>

          <section className="rounded-2xl border border-neutral-200 p-5 text-sm dark:border-neutral-800">
            <h2 className="font-semibold">Terms and refunds</h2>
            <p className="mt-2 text-neutral-600 dark:text-neutral-400">
              {order.billingType === 'one_time'
                ? 'One-time purchase. Access does not renew or expire.'
                : 'Subscription terms apply.'}
            </p>
            <p className="mt-2 text-neutral-600 dark:text-neutral-400">
              {order.refundPolicy ?? 'Refund and cancellation terms have not been published yet.'}
            </p>
          </section>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 text-sm text-neutral-500 dark:text-neutral-400">
          <ShieldCheck className="size-4 text-emerald-600" aria-hidden /> Payments are processed securely by Razorpay.
        </p>
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <Link href="/modules" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-neutral-300 px-5 text-sm font-medium hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800">
            Cancel
          </Link>
          <Button onClick={() => void pay()} loading={processing}>
            {processing ? 'Opening payment…' : 'Continue to payment'}
          </Button>
        </div>
      </div>
    </div>
  );
}
