import { describe, expect, it } from 'vitest';
import { minorToPriceInput, parsePriceToMinor } from './price';

describe('parsePriceToMinor', () => {
  it('converts rupees to integer paise exactly', () => {
    expect(parsePriceToMinor('499')).toBe(49900);
    expect(parsePriceToMinor('499.5')).toBe(49950);
    expect(parsePriceToMinor('499.05')).toBe(49905);
    expect(parsePriceToMinor('0.29')).toBe(29); // 0.29 * 100 = 28.999… in floats
    expect(parsePriceToMinor(' 1.10 ')).toBe(110);
  });
  it('rejects anything that is not a plain amount', () => {
    for (const bad of ['', 'abc', '-5', '1.234', '1,000', '1e3', '.5', '5.', '1234567890']) {
      expect(parsePriceToMinor(bad), bad).toBeNull();
    }
  });
});

describe('minorToPriceInput', () => {
  it('round-trips with the parser', () => {
    for (const minor of [0, 5, 29, 100, 49900, 49905, 49950]) {
      expect(parsePriceToMinor(minorToPriceInput(minor))).toBe(minor);
    }
    expect(minorToPriceInput(null)).toBe('');
  });
});
