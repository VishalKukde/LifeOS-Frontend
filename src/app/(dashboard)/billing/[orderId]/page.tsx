import type { Metadata } from 'next';
import { Suspense } from 'react';
import { OrderDetail } from '@/modules/billing/order-detail';

export const metadata: Metadata = { title: 'Order · LifeOS' };

async function Detail({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  return <OrderDetail orderId={orderId} />;
}

export default function OrderPage({ params }: { params: Promise<{ orderId: string }> }) {
  return (
    <Suspense fallback={<div className="h-72 animate-pulse rounded-2xl bg-neutral-100 dark:bg-neutral-800" aria-busy="true" />}>
      <Detail params={params} />
    </Suspense>
  );
}
