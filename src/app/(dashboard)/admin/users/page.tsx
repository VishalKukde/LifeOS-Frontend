import type { Metadata } from 'next';
import { UsersView } from '@/modules/admin/users-view';

export const metadata: Metadata = { title: 'Admin · Users · LifeOS' };

export default function AdminUsersViewPage() {
  return <UsersView />;
}
