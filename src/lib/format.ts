/** Formats an integer amount in minor units (e.g. paise) as currency. Never uses float maths on money. */
export function formatMoney(minor: number, currency: string): string {
  const exponent = new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2;
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency }).format(minor / 10 ** exponent);
}
