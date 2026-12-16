import { api } from '@/lib/api';

export interface Project {
  id: string;
  name: string;
  description: string;
  color: string;
  isArchived: boolean;
  openTaskCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectInput {
  name: string;
  description: string;
  color: string;
}

export const projectsApi = {
  list: () => api<{ projects: Project[] }>('/projects').then((d) => d.projects),
  create: (body: ProjectInput) => api<{ project: Project }>('/projects', { method: 'POST', body }).then((d) => d.project),
  update: (id: string, body: Partial<ProjectInput> & { isArchived?: boolean }) =>
    api<{ project: Project }>(`/projects/${id}`, { method: 'PATCH', body }).then((d) => d.project),
  remove: (id: string) => api<null>(`/projects/${id}`, { method: 'DELETE' }),
};
