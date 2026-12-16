import type { Metadata } from 'next';
import { BillingHistory } from '@/modules/billing/billing-history';

export const metadata: Metadata = { title: 'Billing · LifeOS' };

export default function BillingPage() {
  return <BillingHistory />;
}
