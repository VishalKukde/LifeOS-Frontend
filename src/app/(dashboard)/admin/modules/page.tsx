import type { Metadata } from 'next';
import { ModulesView } from '@/modules/admin/modules-view';

export const metadata: Metadata = { title: 'Admin · Modules · LifeOS' };

export default function AdminModulesViewPage() {
  return <ModulesView />;
}
