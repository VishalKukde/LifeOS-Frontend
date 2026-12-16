'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FormField } from '@/components/common/form-field';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { taskFormSchema, toTaskInput, type TaskFormValues } from '@/lib/validation/task';
import {
  PRIORITY_LABEL,
  STATUS_LABEL,
  TASK_PRIORITIES,
  TASK_STATUSES,
  type Task,
} from './tasks.api';
import { useCreateTask, useUpdateTask, useProjects } from './use-tasks';

function defaults(task?: Task | null): TaskFormValues {
  return {
    title: task?.title ?? '',
    description: task?.description ?? '',
    status: task?.status ?? 'todo',
    priority: task?.priority ?? 'medium',
    dueDate: task?.dueDate ? task.dueDate.slice(0, 10) : '',
    tags: task?.tags.join(', ') ?? '',
    projectId: task?.projectId ?? '',
  };
}

/** Create (task omitted) or edit (task given). Mounts its form only while open. */
export function TaskFormDialog({ open, task, onClose }: { open: boolean; task?: Task | null; onClose: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} title={task ? 'Edit task' : 'New task'}>
      <TaskForm task={task ?? null} onClose={onClose} />
    </Dialog>
  );
}

function TaskForm({ task, onClose }: { task: Task | null; onClose: () => void }) {
  const { data: projects = [] } = useProjects();
  const create = useCreateTask(onClose);
  const update = useUpdateTask(onClose);
  const pending = create.isPending || update.isPending;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TaskFormValues>({ resolver: zodResolver(taskFormSchema), defaultValues: defaults(task) });

  const onSubmit = (values: TaskFormValues) => {
    const input = toTaskInput(values);
    if (task) update.mutate({ id: task.id, ...input });
    else create.mutate(input);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FormField id="title" label="Title" error={errors.title?.message}>
        {(a) => <Input {...a} autoFocus autoComplete="off" {...register('title')} />}
      </FormField>
      <FormField id="description" label="Description" error={errors.description?.message}>
        {(a) => <Textarea {...a} {...register('description')} />}
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="status" label="Status" error={errors.status?.message}>
          {(a) => (
            <Select {...a} {...register('status')}>
              {TASK_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABEL[s]}
                </option>
              ))}
            </Select>
          )}
        </FormField>
        <FormField id="priority" label="Priority" error={errors.priority?.message}>
          {(a) => (
            <Select {...a} {...register('priority')}>
              {TASK_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {PRIORITY_LABEL[p]}
                </option>
              ))}
            </Select>
          )}
        </FormField>
        <FormField id="dueDate" label="Due date" error={errors.dueDate?.message}>
          {(a) => <Input {...a} type="date" {...register('dueDate')} />}
        </FormField>
        <FormField id="projectId" label="Project" error={errors.projectId?.message}>
          {(a) => (
            <Select {...a} {...register('projectId')}>
              <option value="">No project</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          )}
        </FormField>
      </div>

      <FormField id="tags" label="Tags" hint="Separate with commas, e.g. work, urgent" error={errors.tags?.message}>
        {(a) => <Input {...a} autoComplete="off" {...register('tags')} />}
      </FormField>

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onClose} disabled={pending}>
          Cancel
        </Button>
        <Button type="submit" loading={pending}>
          {task ? 'Save changes' : 'Create task'}
        </Button>
      </div>
    </form>
  );
}
