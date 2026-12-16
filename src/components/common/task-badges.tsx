import { cn } from '@/lib/utils';
import { PRIORITY_LABEL, STATUS_LABEL, type TaskPriority, type TaskStatus } from '@/modules/tasks/tasks.api';

const PRIORITY_STYLE: Record<TaskPriority, string> = {
  low: 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300',
  medium: 'bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300',
  high: 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  urgent: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300',
};

const STATUS_STYLE: Record<TaskStatus, string> = {
  todo: 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300',
  in_progress: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300',
  completed: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
};

const base = 'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium';

export const PriorityBadge = ({ priority }: { priority: TaskPriority }) => (
  <span className={cn(base, PRIORITY_STYLE[priority])}>{PRIORITY_LABEL[priority]}</span>
);

export const StatusBadge = ({ status }: { status: TaskStatus }) => (
  <span className={cn(base, STATUS_STYLE[status])}>{STATUS_LABEL[status]}</span>
);
