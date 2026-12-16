import type { Metadata } from 'next';
import { ModuleGate } from '@/components/common/module-gate';
import { TasksView } from '@/modules/tasks/tasks-view';

export const metadata: Metadata = { title: 'Tasks · LifeOS' };

export default function TasksPage() {
  return (
    <ModuleGate slug="tasks">
      <TasksView />
    </ModuleGate>
  );
}
