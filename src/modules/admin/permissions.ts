import type { AuthUser } from '@/modules/auth/auth.api';

/** Mirrors the backend permission catalogue. The backend is the real gate; this only shapes the UI. */
export const PERMISSIONS = {
  USERS_READ: 'users:read',
  USERS_MANAGE: 'users:manage',
  ROLES_MANAGE: 'roles:manage',
  MODULES_MANAGE: 'modules:manage',
  ORDERS_READ: 'orders:read',
  ENTITLEMENTS_MANAGE: 'entitlements:manage',
  AUDIT_READ: 'audit:read',
  SETTINGS_MANAGE: 'settings:manage',
} as const;

export function can(user: Pick<AuthUser, 'permissions'> | null | undefined, permission: string): boolean {
  return Boolean(user && (user.permissions.includes('*') || user.permissions.includes(permission)));
}

/** True when the account holds at least one admin permission. */
export function isAdminUser(user: Pick<AuthUser, 'permissions'> | null | undefined): boolean {
  return Boolean(user && user.permissions.length > 0);
}

export interface AdminNavItem {
  href: string;
  label: string;
  permission?: string;
  /** Any one of these is enough. */
  anyOf?: string[];
}

export const ADMIN_NAV: AdminNavItem[] = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/users', label: 'Users', permission: PERMISSIONS.USERS_READ },
  { href: '/admin/roles', label: 'Roles', anyOf: [PERMISSIONS.ROLES_MANAGE, PERMISSIONS.USERS_READ] },
  { href: '/admin/modules', label: 'Modules', permission: PERMISSIONS.MODULES_MANAGE },
  { href: '/admin/orders', label: 'Orders', permission: PERMISSIONS.ORDERS_READ },
  { href: '/admin/entitlements', label: 'Access', permission: PERMISSIONS.ENTITLEMENTS_MANAGE },
  { href: '/admin/audit', label: 'Audit log', permission: PERMISSIONS.AUDIT_READ },
  { href: '/admin/settings', label: 'Settings', permission: PERMISSIONS.SETTINGS_MANAGE },
];

export function visibleNav(user: Pick<AuthUser, 'permissions'> | null | undefined): AdminNavItem[] {
  return ADMIN_NAV.filter((i) => (i.permission ? can(user, i.permission) : i.anyOf ? i.anyOf.some((p) => can(user, p)) : true));
}
