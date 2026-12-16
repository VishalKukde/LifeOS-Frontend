'use client';

import { Archive, ArchiveRestore, CalendarDays, Check, Pencil, Trash2 } from 'lucide-react';
import { PriorityBadge } from '@/components/common/task-badges';
import { Select } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import type { Project } from '@/modules/projects/projects.api';
import { STATUS_LABEL, TASK_STATUSES, type Task, type TaskStatus } from './tasks.api';

const dateFmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export function isOverdue(task: Pick<Task, 'dueDate' | 'status'>, now = new Date()): boolean {
  if (!task.dueDate || task.status === 'completed') return false;
  const startOfToday = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return new Date(task.dueDate).getTime() < startOfToday;
}

export function TaskRow({
  task,
  project,
  onStatus,
  onEdit,
  onArchive,
  onDelete,
}: {
  task: Task;
  project?: Project | undefined;
  onStatus: (status: TaskStatus) => void;
  onEdit: () => void;
  onArchive: () => void;
  onDelete: () => void;
}) {
  const done = task.status === 'completed';
  const overdue = isOverdue(task);
  const iconBtn =
    'grid size-10 place-items-center rounded-lg text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:hover:bg-neutral-800 dark:hover:text-white';

  return (
    <li
      className={cn(
        'flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center dark:border-neutral-800 dark:bg-neutral-900',
        task.isArchived && 'opacity-70',
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <button
          type="button"
          role="checkbox"
          aria-checked={done}
          aria-label={done ? `Mark "${task.title}" as to do` : `Mark "${task.title}" as completed`}
          onClick={() => onStatus(done ? 'todo' : 'completed')}
          className={cn(
            'mt-0.5 grid size-6 shrink-0 place-items-center rounded-md border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500',
            done ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-neutral-300 hover:border-indigo-500 dark:border-neutral-600',
          )}
        >
          {done && <Check className="size-4" aria-hidden />}
        </button>

        <div className="min-w-0 flex-1">
          <p className={cn('break-words font-medium', done && 'text-neutral-500 dark:text-neutral-400 line-through')}>{task.title}</p>
          {task.description && (
            <p className="mt-0.5 line-clamp-2 break-words text-sm text-neutral-500 dark:text-neutral-400">{task.description}</p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
            <PriorityBadge priority={task.priority} />
            {task.dueDate && (
              <span
                className={cn(
                  'inline-flex items-center gap-1',
                  overdue ? 'font-medium text-red-600 dark:text-red-400' : 'text-neutral-500 dark:text-neutral-400',
                )}
              >
                <CalendarDays className="size-3.5" aria-hidden />
                {overdue && <span className="sr-only">Overdue: </span>}
                {dateFmt.format(new Date(task.dueDate))}
                {overdue && ' · Overdue'}
              </span>
            )}
            {project && (
              <span className="inline-flex items-center gap-1 text-neutral-500 dark:text-neutral-400">
                <span className="size-2 rounded-full" style={{ backgroundColor: project.color }} aria-hidden />
                {project.name}
              </span>
            )}
            {task.tags.map((tag) => (
              <span key={tag} className="rounded bg-neutral-100 px-1.5 py-0.5 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 sm:justify-end">
        <label className="sr-only" htmlFor={`status-${task.id}`}>
          Status for {task.title}
        </label>
        <Select
          id={`status-${task.id}`}
          value={task.status}
          onChange={(e) => onStatus(e.target.value as TaskStatus)}
          className="w-auto min-w-36"
        >
          {TASK_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </Select>
        <div className="flex">
          <button type="button" onClick={onEdit} className={iconBtn} aria-label={`Edit ${task.title}`}>
            <Pencil className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={onArchive}
            className={iconBtn}
            aria-label={task.isArchived ? `Unarchive ${task.title}` : `Archive ${task.title}`}
          >
            {task.isArchived ? <ArchiveRestore className="size-4" aria-hidden /> : <Archive className="size-4" aria-hidden />}
          </button>
          <button type="button" onClick={onDelete} className={`${iconBtn} hover:text-red-600`} aria-label={`Delete ${task.title}`}>
            <Trash2 className="size-4" aria-hidden />
          </button>
        </div>
      </div>
    </li>
  );
}
