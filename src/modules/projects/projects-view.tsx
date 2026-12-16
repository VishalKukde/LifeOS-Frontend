'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { EmptyState, ErrorState } from '@/components/common/empty-state';
import { FormField } from '@/components/common/form-field';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { projectFormSchema, type ProjectFormValues } from '@/lib/validation/task';
import { errorMessage, useProjects } from '@/modules/tasks/use-tasks';
import { projectsApi, type Project } from './projects.api';

function useProjectMutations(onDone: () => void) {
  const qc = useQueryClient();
  const refresh = () => Promise.all([qc.invalidateQueries({ queryKey: ['projects'] }), qc.invalidateQueries({ queryKey: ['tasks'] })]);
  const save = useMutation({
    mutationFn: ({ id, values }: { id?: string | undefined; values: ProjectFormValues }) =>
      id ? projectsApi.update(id, values) : projectsApi.create(values),
    onSuccess: async (_d, vars) => {
      toast.success(vars.id ? 'Project updated' : 'Project created');
      await refresh();
      onDone();
    },
    onError: (err) => toast.error(errorMessage(err, 'Could not save the project.')),
  });
  const remove = useMutation({
    mutationFn: (id: string) => projectsApi.remove(id),
    onSuccess: async () => {
      toast.success('Project deleted. Its tasks were kept.');
      await refresh();
      onDone();
    },
    onError: (err) => toast.error(errorMessage(err, 'Could not delete the project.')),
  });
  return { save, remove };
}

function ProjectForm({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const { save } = useProjectMutations(onClose);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: { name: project?.name ?? '', description: project?.description ?? '', color: project?.color ?? '#4f46e5' },
  });

  return (
    <form onSubmit={handleSubmit((values) => save.mutate({ id: project?.id, values }))} className="space-y-4" noValidate>
      <FormField id="name" label="Name" error={errors.name?.message}>
        {(a) => <Input {...a} autoFocus autoComplete="off" {...register('name')} />}
      </FormField>
      <FormField id="description" label="Description" error={errors.description?.message}>
        {(a) => <Textarea rows={3} {...a} {...register('description')} />}
      </FormField>
      <FormField id="color" label="Colour" error={errors.color?.message}>
        {(a) => <Input {...a} type="color" className="h-11 w-20 p-1" {...register('color')} />}
      </FormField>
      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onClose} disabled={save.isPending}>
          Cancel
        </Button>
        <Button type="submit" loading={save.isPending}>
          {project ? 'Save changes' : 'Create project'}
        </Button>
      </div>
    </form>
  );
}

export function ProjectsView() {
  const { data: projects, isLoading, error, refetch } = useProjects();
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState<Project | null>(null);
  const { remove } = useProjectMutations(() => setDeleting(null));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">Group related tasks together.</p>
        </div>
        <Button onClick={() => setCreating(true)}>
          <Plus className="size-4" aria-hidden /> New project
        </Button>
      </div>

      {isLoading ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {Array.from({ length: 3 }, (_, i) => (
            <li key={i} className="h-32 animate-pulse rounded-2xl bg-neutral-100 dark:bg-neutral-800" />
          ))}
        </ul>
      ) : error ? (
        <ErrorState message="We could not load your projects." onRetry={() => void refetch()} />
      ) : projects && projects.length === 0 ? (
        <EmptyState
          title="No projects yet"
          description="Projects help you group related tasks."
          action={<Button onClick={() => setCreating(true)}><Plus className="size-4" aria-hidden /> New project</Button>}
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects?.map((p) => (
            <li key={p.id} className="flex flex-col rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="size-3 shrink-0 rounded-full" style={{ backgroundColor: p.color }} aria-hidden />
                  <h2 className="truncate font-semibold">{p.name}</h2>
                </div>
                <div className="-mr-2 -mt-2 flex shrink-0">
                  <button type="button" onClick={() => setEditing(p)} aria-label={`Edit ${p.name}`} className="grid size-10 place-items-center rounded-lg text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800">
                    <Pencil className="size-4" aria-hidden />
                  </button>
                  <button type="button" onClick={() => setDeleting(p)} aria-label={`Delete ${p.name}`} className="grid size-10 place-items-center rounded-lg text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 hover:text-red-600 dark:hover:bg-neutral-800">
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </div>
              </div>
              {p.description && <p className="mt-2 line-clamp-2 break-words text-sm text-neutral-500 dark:text-neutral-400">{p.description}</p>}
              <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400">
                {p.openTaskCount ?? 0} open {p.openTaskCount === 1 ? 'task' : 'tasks'}
              </p>
              <Link href="/tasks" className="mt-3 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                View tasks
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={creating} onClose={() => setCreating(false)} title="New project">
        <ProjectForm project={null} onClose={() => setCreating(false)} />
      </Dialog>
      <Dialog open={editing !== null} onClose={() => setEditing(null)} title="Edit project">
        <ProjectForm project={editing} onClose={() => setEditing(null)} />
      </Dialog>
      <ConfirmDialog
        open={deleting !== null}
        title="Delete project?"
        message={deleting ? `"${deleting.name}" will be deleted. Its tasks are kept but will no longer belong to a project.` : ''}
        loading={remove.isPending}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
