import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CheckoutView } from '@/modules/billing/checkout-view';

export const metadata: Metadata = { title: 'Checkout · LifeOS' };

async function Checkout({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  return <CheckoutView orderId={orderId} />;
}

export default function CheckoutPage({ params }: { params: Promise<{ orderId: string }> }) {
  return (
    <Suspense fallback={<div className="h-72 animate-pulse rounded-2xl bg-neutral-100 dark:bg-neutral-800" aria-busy="true" />}>
      <Checkout params={params} />
    </Suspense>
  );
}
