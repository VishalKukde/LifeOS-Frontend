import type { Metadata } from 'next';
import { EntitlementsView } from '@/modules/admin/entitlements-view';

export const metadata: Metadata = { title: 'Admin · Access · LifeOS' };

export default function AdminEntitlementsViewPage() {
  return <EntitlementsView />;
}
