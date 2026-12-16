'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiError } from '@/lib/api';
import { projectsApi } from '@/modules/projects/projects.api';
import { tasksApi, type TaskInput, type TaskQuery, type TaskStatus } from './tasks.api';

export const errorMessage = (err: unknown, fallback = 'Something went wrong. Please try again.') =>
  err instanceof ApiError ? err.message : fallback;

export function useTaskList(query: TaskQuery) {
  return useQuery({
    queryKey: ['tasks', 'list', query],
    queryFn: () => tasksApi.list(query),
    placeholderData: keepPreviousData, // keep the old page visible while filters change
  });
}

export const useTaskStats = () => useQuery({ queryKey: ['tasks', 'stats'], queryFn: tasksApi.stats });
export const useUpcoming = () => useQuery({ queryKey: ['tasks', 'upcoming'], queryFn: () => tasksApi.upcoming() });
export const useRecentTasks = () =>
  useQuery({
    queryKey: ['tasks', 'recent'],
    queryFn: () => tasksApi.list({ sortBy: 'updatedAt', order: 'desc', limit: 5 }).then((d) => d.tasks),
  });
export const useProjects = () => useQuery({ queryKey: ['projects'], queryFn: projectsApi.list });

/** Any task mutation can change lists, stats, upcoming and project counts. */
function useInvalidate() {
  const qc = useQueryClient();
  return () => Promise.all([qc.invalidateQueries({ queryKey: ['tasks'] }), qc.invalidateQueries({ queryKey: ['projects'] })]);
}

export function useCreateTask(onDone?: () => void) {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (input: TaskInput) => tasksApi.create(input),
    onSuccess: async () => {
      toast.success('Task created');
      await invalidate();
      onDone?.();
    },
    onError: (err) => toast.error(errorMessage(err, 'Could not create the task.')),
  });
}

export function useUpdateTask(onDone?: () => void) {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, ...patch }: { id: string } & Partial<TaskInput> & { isArchived?: boolean }) =>
      tasksApi.update(id, patch),
    onSuccess: async () => {
      await invalidate();
      onDone?.();
    },
    onError: (err) => toast.error(errorMessage(err, 'Could not update the task.')),
  });
}

export function useSetTaskStatus() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: TaskStatus }) => tasksApi.setStatus(id, status),
    onSuccess: () => invalidate(),
    onError: (err) => toast.error(errorMessage(err, 'Could not change the status.')),
  });
}

export function useDeleteTask(onDone?: () => void) {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (id: string) => tasksApi.remove(id),
    onSuccess: async () => {
      toast.success('Task deleted');
      await invalidate();
      onDone?.();
    },
    onError: (err) => toast.error(errorMessage(err, 'Could not delete the task.')),
  });
}
