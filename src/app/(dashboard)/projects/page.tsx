import type { Metadata } from 'next';
import { ModuleGate } from '@/components/common/module-gate';
import { ProjectsView } from '@/modules/projects/projects-view';

export const metadata: Metadata = { title: 'Projects · LifeOS' };

export default function ProjectsPage() {
  return (
    <ModuleGate slug="tasks">
      <ProjectsView />
    </ModuleGate>
  );
}
