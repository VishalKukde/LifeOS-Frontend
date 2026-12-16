/**
 * Converts a rupee amount typed by a person ("499", "499.5", "499.50") into integer paise
 * using string maths only, so money never passes through floating point.
 * Returns null for anything that is not a non-negative amount with at most two decimals.
 */
export function parsePriceToMinor(input: string): number | null {
  const m = /^(\d{1,9})(?:\.(\d{1,2}))?$/.exec(input.trim());
  if (!m) return null;
  const rupees = Number(m[1]);
  const paise = Number((m[2] ?? '').padEnd(2, '0'));
  return rupees * 100 + paise;
}

/** Inverse of parsePriceToMinor, for pre-filling an edit form. */
export function minorToPriceInput(minor: number | null): string {
  if (minor === null) return '';
  const rupees = Math.floor(minor / 100);
  const paise = minor % 100;
  return paise === 0 ? String(rupees) : `${rupees}.${String(paise).padStart(2, '0')}`;
}
