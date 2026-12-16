import type { Metadata } from 'next';
import { RolesView } from '@/modules/admin/roles-view';

export const metadata: Metadata = { title: 'Admin · Roles · LifeOS' };

export default function AdminRolesViewPage() {
  return <RolesView />;
}
