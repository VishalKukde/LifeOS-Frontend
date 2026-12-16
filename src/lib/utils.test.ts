import { describe, expect, it } from 'vitest';
import { safeRedirectPath } from './utils';

describe('safeRedirectPath', () => {
  it('keeps same-site relative paths', () => {
    expect(safeRedirectPath('/tasks')).toBe('/tasks');
    expect(safeRedirectPath('/checkout/abc?x=1')).toBe('/checkout/abc?x=1');
  });
  it('falls back for anything that could leave the site', () => {
    const bad = ['https://evil.com', '//evil.com', '/\\evil.com', '/\t/evil.com', '/\n/evil.com', '/\r/evil.com', 'evil.com', 'javascript:alert(1)', '', null, undefined];
    for (const b of bad) expect(safeRedirectPath(b), String(b)).toBe('/dashboard');
  });
  it('honours a custom fallback', () => {
    expect(safeRedirectPath('//x', '/home')).toBe('/home');
  });
});
