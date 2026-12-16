'use client';

import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { EmptyState, ErrorState } from '@/components/common/empty-state';
import { Pagination } from '@/components/common/pagination';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import {
  PRIORITY_LABEL,
  STATUS_LABEL,
  TASK_PRIORITIES,
  TASK_STATUSES,
  type Task,
  type TaskPriority,
  type TaskQuery,
  type TaskStatus,
} from './tasks.api';
import { TaskFormDialog } from './task-form-dialog';
import { TaskRow } from './task-row';
import { useDeleteTask, useProjects, useSetTaskStatus, useTaskList, useUpdateTask } from './use-tasks';

const PAGE_SIZE = 10;

interface Filters {
  search: string;
  status: TaskStatus | '';
  priority: TaskPriority | '';
  projectId: string;
  due: '' | 'overdue';
  archived: 'false' | 'true';
  sort: string; // "<sortBy>:<order>"
}

const INITIAL: Filters = { search: '', status: '', priority: '', projectId: '', due: '', archived: 'false', sort: 'createdAt:desc' };

const SORTS = [
  { value: 'createdAt:desc', label: 'Newest first' },
  { value: 'createdAt:asc', label: 'Oldest first' },
  { value: 'dueDate:asc', label: 'Due date (soonest)' },
  { value: 'dueDate:desc', label: 'Due date (latest)' },
  { value: 'priority:desc', label: 'Priority (highest)' },
  { value: 'priority:asc', label: 'Priority (lowest)' },
  { value: 'status:asc', label: 'Status' },
  { value: 'updatedAt:desc', label: 'Recently updated' },
];

export function TasksView() {
  const [filters, setFilters] = useState<Filters>(INITIAL);
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Task | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Task | null>(null);

  const search = useDebouncedValue(filters.search.trim());
  const query = useMemo<TaskQuery>(() => {
    const [sortBy, order] = filters.sort.split(':') as [NonNullable<TaskQuery['sortBy']>, 'asc' | 'desc'];
    return {
      page,
      limit: PAGE_SIZE,
      search,
      status: filters.status,
      priority: filters.priority,
      projectId: filters.projectId,
      overdue: filters.due === 'overdue',
      archived: filters.archived,
      sortBy,
      order,
    };
  }, [filters, search, page]);

  const { data, isLoading, isFetching, error, refetch } = useTaskList(query);
  const { data: projects = [] } = useProjects();
  const projectById = useMemo(() => new Map(projects.map((p) => [p.id, p])), [projects]);

  const setStatus = useSetTaskStatus();
  const update = useUpdateTask();
  const remove = useDeleteTask(() => setDeleting(null));

  const change = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  };
  const filtered = JSON.stringify(filters) !== JSON.stringify(INITIAL);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Tasks</h1>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">Plan, prioritise and finish what matters.</p>
        </div>
        <Button onClick={() => setCreating(true)}>
          <Plus className="size-4" aria-hidden /> New task
        </Button>
      </div>

      {/* Filters */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" aria-hidden />
          <Input
            type="search"
            value={filters.search}
            onChange={(e) => change('search', e.target.value)}
            placeholder="Search tasks"
            aria-label="Search tasks"
            className="pl-9"
          />
        </div>
        <Select aria-label="Filter by status" value={filters.status} onChange={(e) => change('status', e.target.value as Filters['status'])}>
          <option value="">All statuses</option>
          {TASK_STATUSES.map((s) => (
            <option key={s} value={s}>{STATUS_LABEL[s]}</option>
          ))}
        </Select>
        <Select aria-label="Filter by priority" value={filters.priority} onChange={(e) => change('priority', e.target.value as Filters['priority'])}>
          <option value="">All priorities</option>
          {TASK_PRIORITIES.map((p) => (
            <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>
          ))}
        </Select>
        <Select aria-label="Filter by project" value={filters.projectId} onChange={(e) => change('projectId', e.target.value)}>
          <option value="">All projects</option>
          <option value="none">No project</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </Select>
        <Select aria-label="Filter by due date" value={filters.due} onChange={(e) => change('due', e.target.value as Filters['due'])}>
          <option value="">Any due date</option>
          <option value="overdue">Overdue</option>
        </Select>
        <Select aria-label="Sort tasks" value={filters.sort} onChange={(e) => change('sort', e.target.value)} className="lg:col-span-2">
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </Select>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={filters.archived === 'true'}
            onChange={(e) => change('archived', e.target.checked ? 'true' : 'false')}
            className="size-4 accent-indigo-600"
          />
          Show archived
        </label>
        {filtered && (
          <Button variant="ghost" onClick={() => { setFilters(INITIAL); setPage(1); }}>
            Clear filters
          </Button>
        )}
      </div>

      {/* Results */}
      {isLoading ? (
        <ul className="space-y-3" aria-busy="true" aria-label="Loading tasks">
          {Array.from({ length: 4 }, (_, i) => (
            <li key={i} className="h-24 animate-pulse rounded-2xl bg-neutral-100 dark:bg-neutral-800" />
          ))}
        </ul>
      ) : error ? (
        <ErrorState message="We could not load your tasks." onRetry={() => void refetch()} />
      ) : data && data.tasks.length === 0 ? (
        filtered ? (
          <EmptyState title="No tasks match your filters" description="Try a different search or clear the filters." />
        ) : (
          <EmptyState
            title="No tasks yet"
            description="Create your first task to get started."
            action={<Button onClick={() => setCreating(true)}><Plus className="size-4" aria-hidden /> New task</Button>}
          />
        )
      ) : (
        data && (
          <div className={isFetching ? 'opacity-70 transition-opacity' : 'transition-opacity'}>
            <ul className="space-y-3">
              {data.tasks.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  project={task.projectId ? projectById.get(task.projectId) : undefined}
                  onStatus={(status) => setStatus.mutate({ id: task.id, status })}
                  onEdit={() => setEditing(task)}
                  onArchive={() => update.mutate({ id: task.id, isArchived: !task.isArchived })}
                  onDelete={() => setDeleting(task)}
                />
              ))}
            </ul>
            <div className="mt-5">
              <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} total={data.pagination.total} onPageChange={setPage} />
            </div>
          </div>
        )
      )}

      <TaskFormDialog open={creating} onClose={() => setCreating(false)} />
      <TaskFormDialog open={editing !== null} task={editing} onClose={() => setEditing(null)} />
      <ConfirmDialog
        open={deleting !== null}
        title="Delete task?"
        message={deleting ? `"${deleting.title}" will be permanently deleted. This cannot be undone.` : ''}
        loading={remove.isPending}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
