import { api } from '@/lib/api';

export interface Paged {
  total: number;
  page: number;
  limit: number;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
  permissions: string[];
  status: 'active' | 'suspended' | 'disabled';
  emailVerified: boolean;
  lastLoginAt: string | null;
  createdAt: string | null;
}

export interface AdminRole {
  key: string;
  name: string;
  permissions: string[];
  isSystem: boolean;
  userCount: number;
}

export interface AdminModule {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  priceMinor: number | null;
  currency: string;
  billingType: 'one_time' | 'subscription';
  billingInterval: 'month' | 'year' | null;
  isPublished: boolean;
  isPurchasable: boolean;
  includedByDefault: boolean;
  sortOrder: number;
  features: string[];
}

export interface AdminOrder {
  id: string;
  receipt: string;
  status: string;
  totalAmount: number;
  subtotal: number;
  taxAmount: number;
  currency: string;
  createdAt: string;
  paidAt: string | null;
  userEmail: string | null;
  items: { moduleName: string; unitPrice: number; quantity: number }[];
  payment: { gatewayPaymentId: string; status: string; method: string | null; failureDescription: string | null } | null;
}

export interface AdminEntitlement {
  id: string;
  userId: string;
  userEmail: string | null;
  moduleId: string;
  moduleName: string | null;
  moduleSlug: string | null;
  source: string;
  status: string;
  effectiveState: string;
  startsAt: string;
  expiresAt: string | null;
}

export interface AuditEntry {
  id: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: string | null;
  reason: string | null;
  before: unknown;
  after: unknown;
  createdAt: string;
}

export interface Overview {
  users?: { total: number; inactive: number };
  orders?: { paid: number; open: number; paidTotalMinor: number };
  entitlements?: { adminGrants: number };
  audit?: { last7Days: number };
}

type Params = Record<string, string | number | undefined>;
const qs = (p: Params = {}) => {
  const s = new URLSearchParams();
  for (const [k, v] of Object.entries(p)) if (v !== undefined && v !== '') s.set(k, String(v));
  const out = s.toString();
  return out ? `?${out}` : '';
};

export const adminApi = {
  overview: () => api<Overview>('/admin/overview'),

  users: (p: Params) => api<Paged & { users: AdminUser[] }>(`/admin/users${qs(p)}`),
  setStatus: (id: string, body: { status: string; reason: string }) =>
    api<{ user: AdminUser }>(`/admin/users/${id}/status`, { method: 'PATCH', body }),
  setAccess: (id: string, body: { role?: string; permissions?: string[]; reason: string }) =>
    api<{ user: AdminUser }>(`/admin/users/${id}/access`, { method: 'PATCH', body }),

  roles: () => api<{ roles: AdminRole[]; permissions: string[] }>('/admin/roles'),
  createRole: (body: { key: string; name: string; permissions: string[] }) =>
    api<{ role: AdminRole }>('/admin/roles', { method: 'POST', body }),
  updateRole: (key: string, body: { name?: string; permissions?: string[] }) =>
    api<{ role: AdminRole }>(`/admin/roles/${key}`, { method: 'PATCH', body }),
  deleteRole: (key: string) => api<null>(`/admin/roles/${key}`, { method: 'DELETE' }),

  modules: () => api<{ modules: AdminModule[] }>('/admin/modules').then((d) => d.modules),
  createModule: (body: Partial<AdminModule> & { slug: string; name: string; description: string }) =>
    api<{ module: AdminModule }>('/admin/modules', { method: 'POST', body }),
  updateModule: (id: string, body: Partial<Omit<AdminModule, 'id' | 'slug' | 'includedByDefault'>>) =>
    api<{ module: AdminModule }>(`/admin/modules/${id}`, { method: 'PATCH', body }),

  orders: (p: Params) => api<Paged & { orders: AdminOrder[] }>(`/admin/orders${qs(p)}`),

  entitlements: (p: Params) => api<Paged & { entitlements: AdminEntitlement[] }>(`/admin/entitlements${qs(p)}`),
  grant: (body: { userId: string; moduleId: string; reason: string; expiresAt?: string | null }) =>
    api<{ entitlementId: string }>('/admin/entitlements/grant', { method: 'POST', body }),
  revoke: (id: string, reason: string) =>
    api<{ entitlementId: string }>(`/admin/entitlements/${id}/revoke`, { method: 'POST', body: { reason } }),

  audit: (p: Params) => api<Paged & { entries: AuditEntry[] }>(`/admin/audit${qs(p)}`),

  settings: () => api<{ settings: { signupEnabled: boolean } }>('/admin/settings').then((d) => d.settings),
  updateSettings: (body: { signupEnabled?: boolean }) =>
    api<{ settings: { signupEnabled: boolean } }>('/admin/settings', { method: 'PATCH', body }),
};
