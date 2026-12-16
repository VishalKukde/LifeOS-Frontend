import { api } from '@/lib/api';

export const TASK_STATUSES = ['todo', 'in_progress', 'completed'] as const;
export const TASK_PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export const STATUS_LABEL: Record<TaskStatus, string> = {
  todo: 'To do',
  in_progress: 'In progress',
  completed: 'Completed',
};
export const PRIORITY_LABEL: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  urgent: 'Urgent',
};

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  tags: string[];
  projectId: string | null;
  isArchived: boolean;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TaskInput {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  tags: string[];
  projectId: string | null;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface TaskQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: TaskStatus | '';
  priority?: TaskPriority | '';
  /** A project id, or "none". */
  projectId?: string;
  archived?: 'true' | 'false' | 'all';
  overdue?: boolean;
  sortBy?: 'createdAt' | 'updatedAt' | 'dueDate' | 'priority' | 'status';
  order?: 'asc' | 'desc';
}

export interface TaskStats {
  total: number;
  byStatus: Record<TaskStatus, number>;
  openByPriority: Record<TaskPriority, number>;
  overdue: number;
  dueSoon: number;
  completedLast7Days: number;
  completionRate: number;
}

function toSearch(query: TaskQuery): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === '' || value === false) continue;
    params.set(key, String(value));
  }
  const s = params.toString();
  return s ? `?${s}` : '';
}

export const tasksApi = {
  list: (query: TaskQuery) => api<{ tasks: Task[]; pagination: Pagination }>(`/tasks${toSearch(query)}`),
  create: (body: TaskInput) => api<{ task: Task }>('/tasks', { method: 'POST', body }).then((d) => d.task),
  update: (id: string, body: Partial<TaskInput> & { isArchived?: boolean }) =>
    api<{ task: Task }>(`/tasks/${id}`, { method: 'PATCH', body }).then((d) => d.task),
  setStatus: (id: string, status: TaskStatus) =>
    api<{ task: Task }>(`/tasks/${id}/status`, { method: 'PATCH', body: { status } }).then((d) => d.task),
  remove: (id: string) => api<null>(`/tasks/${id}`, { method: 'DELETE' }),
  stats: () => api<{ stats: TaskStats }>('/tasks/stats').then((d) => d.stats),
  upcoming: (days = 7, limit = 5) =>
    api<{ overdue: Task[]; upcoming: Task[] }>(`/tasks/upcoming?days=${days}&limit=${limit}`),
};
