'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { ErrorState } from '@/components/common/empty-state';
import { ModuleGate } from '@/components/common/module-gate';
import { PriorityBadge, StatusBadge } from '@/components/common/task-badges';
import { StatusChart } from '@/components/charts/status-chart';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAuth } from '@/providers/auth-provider';
import { TaskFormDialog } from '@/modules/tasks/task-form-dialog';
import { isOverdue } from '@/modules/tasks/task-row';
import type { Task } from '@/modules/tasks/tasks.api';
import { useRecentTasks, useTaskStats, useUpcoming } from '@/modules/tasks/use-tasks';

const dateFmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });

function Card({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold">{title}</h2>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Stat({ label, value, tone }: { label: string; value: number | string; tone?: 'danger' }) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      <p className="text-sm text-neutral-500 dark:text-neutral-400">{label}</p>
      <p className={cn('mt-1 text-3xl font-semibold tabular-nums', tone === 'danger' && Number(value) > 0 && 'text-red-600 dark:text-red-400')}>
        {value}
      </p>
    </div>
  );
}

function TaskList({ tasks, empty }: { tasks: Task[]; empty: string }) {
  if (tasks.length === 0) return <p className="text-sm text-neutral-500 dark:text-neutral-400">{empty}</p>;
  return (
    <ul className="divide-y divide-neutral-100 dark:divide-neutral-800">
      {tasks.map((t) => (
        <li key={t.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{t.title}</p>
            <p className={cn('text-xs', isOverdue(t) ? 'text-red-600 dark:text-red-400' : 'text-neutral-500 dark:text-neutral-400')}>
              {t.dueDate ? `Due ${dateFmt.format(new Date(t.dueDate))}` : 'No due date'}
            </p>
          </div>
          <PriorityBadge priority={t.priority} />
        </li>
      ))}
    </ul>
  );
}

function TaskSections() {
  const stats = useTaskStats();
  const upcoming = useUpcoming();
  const recent = useRecentTasks();

  if (stats.error) {
    return <ErrorState message="We could not load your task summary." onRetry={() => void stats.refetch()} />;
  }

  const s = stats.data;
  const open = s ? s.byStatus.todo + s.byStatus.in_progress : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Open tasks" value={s ? open : '–'} />
        <Stat label="In progress" value={s ? s.byStatus.in_progress : '–'} />
        <Stat label="Overdue" value={s ? s.overdue : '–'} tone="danger" />
        <Stat label="Done in 7 days" value={s ? s.completedLast7Days : '–'} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Tasks by status" action={s && s.total > 0 ? <span className="text-sm text-neutral-500 dark:text-neutral-400">{s.completionRate}% complete</span> : null}>
          {s ? <StatusChart counts={s.byStatus} /> : <div className="h-48 animate-pulse rounded-xl bg-neutral-100 dark:bg-neutral-800" />}
        </Card>

        <Card title="Needs attention" action={<Link href="/tasks" className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline">All tasks</Link>}>
          {upcoming.isLoading ? (
            <div className="h-32 animate-pulse rounded-xl bg-neutral-100 dark:bg-neutral-800" />
          ) : upcoming.error ? (
            <p className="text-sm text-neutral-500 dark:text-neutral-400">Could not load due tasks.</p>
          ) : (
            <div className="space-y-5">
              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-red-600 dark:text-red-400">Overdue</h3>
                <TaskList tasks={upcoming.data?.overdue ?? []} empty="Nothing overdue. Nice work." />
              </div>
              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">Due in the next 7 days</h3>
                <TaskList tasks={upcoming.data?.upcoming ?? []} empty="Nothing due soon." />
              </div>
            </div>
          )}
        </Card>
      </div>

      <Card title="Recently updated">
        {recent.isLoading ? (
          <div className="h-24 animate-pulse rounded-xl bg-neutral-100 dark:bg-neutral-800" />
        ) : recent.data && recent.data.length > 0 ? (
          <ul className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {recent.data.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                <p className="min-w-0 truncate text-sm font-medium">{t.title}</p>
                <StatusBadge status={t.status} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-neutral-500 dark:text-neutral-400">No tasks yet. Create one to get started.</p>
        )}
      </Card>
    </div>
  );
}

export function DashboardView() {
  const { user } = useAuth();
  const [creating, setCreating] = useState(false);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Welcome back, {user?.name?.split(' ')[0]}</h1>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">Here&apos;s where things stand.</p>
        </div>
        <Button onClick={() => setCreating(true)}>
          <Plus className="size-4" aria-hidden /> Quick add task
        </Button>
      </div>

      {/* Private task data is shown only if the user holds a Task Tracker entitlement. */}
      <ModuleGate slug="tasks">
        <TaskSections />
      </ModuleGate>

      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <Link href="/my-modules" className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline">My Modules</Link>
        <Link href="/modules" className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline">Browse the catalogue</Link>
      </div>

      <TaskFormDialog open={creating} onClose={() => setCreating(false)} />
    </div>
  );
}
