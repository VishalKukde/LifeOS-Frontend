import { z } from 'zod';
import { TASK_PRIORITIES, TASK_STATUSES, type TaskInput } from '@/modules/tasks/tasks.api';

export const taskFormSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200, 'Title must be at most 200 characters'),
  description: z.string().trim().max(5000, 'Description is too long'),
  status: z.enum(TASK_STATUSES),
  priority: z.enum(TASK_PRIORITIES),
  /** "YYYY-MM-DD" from a date input, or empty for none. */
  dueDate: z.string().refine((v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v), 'Enter a valid date'),
  /** Comma-separated in the UI. */
  tags: z
    .string()
    .refine((v) => parseTags(v).length <= 20, 'At most 20 tags')
    .refine((v) => parseTags(v).every((t) => t.length <= 30), 'Each tag must be at most 30 characters'),
  /** Empty string means "no project". */
  projectId: z.string(),
});

export type TaskFormValues = z.infer<typeof taskFormSchema>;

export function parseTags(raw: string): string[] {
  return [...new Set(raw.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean))];
}

export function toTaskInput(v: TaskFormValues): TaskInput {
  return {
    title: v.title,
    description: v.description,
    status: v.status,
    priority: v.priority,
    dueDate: v.dueDate === '' ? null : v.dueDate,
    tags: parseTags(v.tags),
    projectId: v.projectId === '' ? null : v.projectId,
  };
}

export const projectFormSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(80, 'Name must be at most 80 characters'),
  description: z.string().trim().max(500, 'Description is too long'),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Pick a colour'),
});
export type ProjectFormValues = z.infer<typeof projectFormSchema>;
