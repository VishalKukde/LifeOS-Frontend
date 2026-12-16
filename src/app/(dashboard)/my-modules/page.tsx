import type { Metadata } from 'next';
import { MyModules } from '@/modules/module-catalogue/my-modules';

export const metadata: Metadata = { title: 'My Modules · LifeOS' };

export default function MyModulesPage() {
  return <MyModules />;
}
