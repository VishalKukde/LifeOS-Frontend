import { describe, expect, it } from 'vitest';
import { formatMoney } from '@/lib/format';
import { ORDER_STATUS_LABEL, taxRateLabel, type OrderStatus } from './billing.api';

describe('taxRateLabel', () => {
  it('returns null when no tax is configured', () => {
    expect(taxRateLabel(0)).toBeNull();
  });
  it('formats basis points as a percentage', () => {
    expect(taxRateLabel(1800)).toBe('18%');
    expect(taxRateLabel(250)).toBe('2.5%');
    expect(taxRateLabel(1)).toBe('0.01%');
  });
});

describe('formatMoney for payments', () => {
  it('converts integer paise to rupees without float drift', () => {
    expect(formatMoney(49900, 'INR')).toContain('499.00');
    expect(formatMoney(1, 'INR')).toContain('0.01');
  });
});

describe('order status labels', () => {
  it('has a human label for every order status', () => {
    const all: OrderStatus[] = ['created', 'pending_payment', 'paid', 'failed', 'cancelled', 'refunded'];
    for (const s of all) expect(ORDER_STATUS_LABEL[s]).toBeTruthy();
  });
});
