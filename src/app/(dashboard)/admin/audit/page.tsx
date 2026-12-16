import type { Metadata } from 'next';
import { AuditView } from '@/modules/admin/audit-view';

export const metadata: Metadata = { title: 'Admin · Audit · LifeOS' };

export default function AdminAuditViewPage() {
  return <AuditView />;
}
