import { describe, expect, it } from 'vitest';
import { parseTags, projectFormSchema, taskFormSchema, toTaskInput, type TaskFormValues } from './task';

const base: TaskFormValues = {
  title: 'Write docs',
  description: '',
  status: 'todo',
  priority: 'medium',
  dueDate: '',
  tags: '',
  projectId: '',
};

describe('taskFormSchema', () => {
  it('accepts a minimal valid task', () => {
    expect(taskFormSchema.safeParse(base).success).toBe(true);
  });
  it('requires a non-blank title and caps its length', () => {
    expect(taskFormSchema.safeParse({ ...base, title: '   ' }).success).toBe(false);
    expect(taskFormSchema.safeParse({ ...base, title: 'x'.repeat(201) }).success).toBe(false);
  });
  it('validates the due date format but allows empty', () => {
    expect(taskFormSchema.safeParse({ ...base, dueDate: '2026-12-31' }).success).toBe(true);
    expect(taskFormSchema.safeParse({ ...base, dueDate: '31/12/2026' }).success).toBe(false);
  });
  it('rejects unknown status/priority values and too many or too long tags', () => {
    expect(taskFormSchema.safeParse({ ...base, status: 'done' }).success).toBe(false);
    expect(taskFormSchema.safeParse({ ...base, priority: 'asap' }).success).toBe(false);
    expect(taskFormSchema.safeParse({ ...base, tags: Array.from({ length: 21 }, (_, i) => `t${i}`).join(',') }).success).toBe(false);
    expect(taskFormSchema.safeParse({ ...base, tags: 'x'.repeat(31) }).success).toBe(false);
  });
});

describe('parseTags / toTaskInput', () => {
  it('splits on commas, trims, lowercases and de-duplicates', () => {
    expect(parseTags(' Work, home ,,WORK ')).toEqual(['work', 'home']);
    expect(parseTags('')).toEqual([]);
  });
  it('maps empty due date and project to null for the API', () => {
    expect(toTaskInput(base)).toMatchObject({ dueDate: null, projectId: null, tags: [] });
    expect(toTaskInput({ ...base, dueDate: '2026-12-31', projectId: 'abc', tags: 'a,b' })).toMatchObject({
      dueDate: '2026-12-31',
      projectId: 'abc',
      tags: ['a', 'b'],
    });
  });
});

describe('projectFormSchema', () => {
  it('requires a name and a hex colour', () => {
    expect(projectFormSchema.safeParse({ name: 'P', description: '', color: '#112233' }).success).toBe(true);
    expect(projectFormSchema.safeParse({ name: '', description: '', color: '#112233' }).success).toBe(false);
    expect(projectFormSchema.safeParse({ name: 'P', description: '', color: 'red' }).success).toBe(false);
  });
});
