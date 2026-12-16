import { api } from '@/lib/api';

export interface CatalogueModule {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  priceMinor: number | null;
  currency: string;
  billingType: 'one_time' | 'subscription';
  billingInterval: 'month' | 'year' | null;
  isPurchasable: boolean;
  includedByDefault: boolean;
  features: string[];
}

export type AccessState = 'active' | 'pending' | 'expired' | 'revoked' | 'locked';

export interface AccessInfo {
  state: AccessState;
  source: 'default' | 'purchase' | 'admin_grant' | 'promotion' | null;
  startsAt: string | null;
  expiresAt: string | null;
}

export interface UserModuleView {
  module: CatalogueModule;
  /** Null for signed-out visitors. */
  access: AccessInfo | null;
}

export const modulesApi = {
  list: () => api<{ modules: CatalogueModule[] }>('/modules').then((d) => d.modules),
  get: (slug: string) => api<{ module: CatalogueModule }>(`/modules/${slug}`).then((d) => d.module),
  mine: () => api<{ modules: { module: CatalogueModule; access: AccessInfo }[] }>('/me/modules').then((d) => d.modules),
  /** Resolves when the user may use the module; rejects with a 403 ApiError when locked. */
  checkAccess: (slug: string) => api<{ access: true }>(`/modules/${slug}/access`),
};

/** Where an unlocked module lives in the app. Modules without a route are not built yet. */
export const MODULE_ROUTES: Record<string, string> = { tasks: '/tasks' };

export function accessLabel(access: AccessInfo | null): string {
  if (!access || access.state === 'locked') return 'Locked';
  if (access.state === 'active') {
    if (access.source === 'default') return 'Included';
    if (access.source === 'purchase') return 'Purchased';
    return 'Granted';
  }
  return { pending: 'Pending', expired: 'Expired', revoked: 'Revoked' }[access.state];
}
