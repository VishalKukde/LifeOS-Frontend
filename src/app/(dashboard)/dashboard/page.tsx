import type { Metadata } from 'next';
import { DashboardView } from '@/modules/dashboard/dashboard-view';

export const metadata: Metadata = { title: 'Dashboard · LifeOS' };

export default function DashboardPage() {
  return <DashboardView />;
}
