import { describe, expect, it } from 'vitest';
import { formatMoney } from '@/lib/format';
import { accessLabel, type AccessInfo } from './modules.api';

const access = (state: AccessInfo['state'], source: AccessInfo['source'] = null): AccessInfo => ({
  state,
  source,
  startsAt: null,
  expiresAt: null,
});

describe('accessLabel', () => {
  it('distinguishes included, purchased and granted access', () => {
    expect(accessLabel(access('active', 'default'))).toBe('Included');
    expect(accessLabel(access('active', 'purchase'))).toBe('Purchased');
    expect(accessLabel(access('active', 'admin_grant'))).toBe('Granted');
    expect(accessLabel(access('active', 'promotion'))).toBe('Granted');
  });
  it('labels expired, revoked and pending states', () => {
    expect(accessLabel(access('expired', 'purchase'))).toBe('Expired');
    expect(accessLabel(access('revoked', 'admin_grant'))).toBe('Revoked');
    expect(accessLabel(access('pending', 'purchase'))).toBe('Pending');
  });
  it('treats visitors and users without an entitlement as locked', () => {
    expect(accessLabel(null)).toBe('Locked');
    expect(accessLabel(access('locked'))).toBe('Locked');
  });
});

describe('formatMoney', () => {
  it('converts integer minor units to a currency string', () => {
    expect(formatMoney(49900, 'INR')).toContain('499');
    expect(formatMoney(49950, 'INR')).toContain('499.50');
    expect(formatMoney(0, 'INR')).toContain('0');
  });
});
