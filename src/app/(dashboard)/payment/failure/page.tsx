import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PaymentResult } from '@/modules/billing/payment-result';

export const metadata: Metadata = { title: 'Payment · LifeOS' };

export default function PaymentFailurePage() {
  return (
    <Suspense fallback={<div className="mx-auto h-72 max-w-xl animate-pulse rounded-2xl bg-neutral-100 dark:bg-neutral-800" aria-busy="true" />}>
      <PaymentResult page="failure" />
    </Suspense>
  );
}
