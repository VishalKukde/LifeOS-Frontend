import { api } from '@/lib/api';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
  status: string;
  emailVerified: boolean;
  permissions: string[];
}

export const authApi = {
  me: () => api<{ user: AuthUser }>('/auth/me').then((d) => d.user),
  login: (body: { email: string; password: string }) =>
    api<{ user: AuthUser }>('/auth/login', { method: 'POST', body }).then((d) => d.user),
  signup: (body: { name: string; email: string; password: string }) =>
    api<{ user: AuthUser }>('/auth/signup', { method: 'POST', body }).then((d) => d.user),
  logout: () => api<null>('/auth/logout', { method: 'POST' }),
  logoutAll: () => api<null>('/auth/logout-all', { method: 'POST' }),
  forgotPassword: (body: { email: string }) => api<null>('/auth/forgot-password', { method: 'POST', body }),
  resetPassword: (body: { token: string; password: string }) =>
    api<null>('/auth/reset-password', { method: 'POST', body }),
};
