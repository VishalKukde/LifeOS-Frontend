import type { Metadata } from 'next';
import { OrdersView } from '@/modules/admin/orders-view';

export const metadata: Metadata = { title: 'Admin · Orders · LifeOS' };

export default function AdminOrdersViewPage() {
  return <OrdersView />;
}
