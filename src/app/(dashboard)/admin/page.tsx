import type { Metadata } from 'next';
import { OverviewView } from '@/modules/admin/overview-view';

export const metadata: Metadata = { title: 'Admin · Overview · LifeOS' };

export default function AdminOverviewViewPage() {
  return <OverviewView />;
}
