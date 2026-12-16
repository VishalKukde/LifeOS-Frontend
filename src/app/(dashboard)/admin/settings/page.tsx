import type { Metadata } from 'next';
import { SettingsView } from '@/modules/admin/settings-view';

export const metadata: Metadata = { title: 'Admin · Settings · LifeOS' };

export default function AdminSettingsViewPage() {
  return <SettingsView />;
}
