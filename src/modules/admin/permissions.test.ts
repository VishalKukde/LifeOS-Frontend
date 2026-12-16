import { describe, expect, it } from 'vitest';
import { can, isAdminUser, PERMISSIONS, visibleNav } from './permissions';

const user = (permissions: string[]) => ({ permissions });

describe('admin permission helpers', () => {
  it('a plain user is not an admin and sees only the overview entry', () => {
    expect(isAdminUser(user([]))).toBe(false);
    expect(visibleNav(user([])).map((i) => i.href)).toEqual(['/admin']);
  });
  it('shows only the sections a permission opens', () => {
    const nav = visibleNav(user([PERMISSIONS.ORDERS_READ])).map((i) => i.href);
    expect(nav).toEqual(['/admin', '/admin/orders']);
  });
  it('the wildcard opens everything', () => {
    expect(can(user(['*']), PERMISSIONS.AUDIT_READ)).toBe(true);
    expect(visibleNav(user(['*']))).toHaveLength(8);
  });
  it('roles page is visible to either role managers or user readers', () => {
    expect(visibleNav(user([PERMISSIONS.USERS_READ])).some((i) => i.href === '/admin/roles')).toBe(true);
  });
  it('handles a signed-out user', () => {
    expect(can(null, PERMISSIONS.USERS_READ)).toBe(false);
    expect(isAdminUser(undefined)).toBe(false);
  });
});
