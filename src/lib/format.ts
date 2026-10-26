export const APP_TIME_ZONE = 'Asia/Jakarta';
export const APP_CURRENCY = 'IDR';

const numberFormatter = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 0,
});

const decimalFormatter = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 1,
});

const compactRupiahFormatter = new Intl.NumberFormat('id-ID', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

function assertFiniteAmount(amount: number): void {
  if (!Number.isFinite(amount)) {
    throw new RangeError('Amount must be a finite number');
  }
}

/**
 * Format angka menjadi Rupiah tanpa desimal, mengikuti contoh di spesifikasi:
 * 1250000 -> "Rp 1.250.000".
 */
export function formatRupiah(amount: number): string {
  assertFiniteAmount(amount);

  return `Rp ${numberFormatter.format(amount)}`;
}

/** Formats a compact amount for chart axes, for example "Rp 4,7 jt". */
export function formatRupiahCompact(amount: number): string {
  assertFiniteAmount(amount);

  return `Rp ${compactRupiahFormatter.format(amount)}`;
}

/** Formats a number with Indonesian separators and at most one decimal. */
export function formatDecimal(value: number): string {
  assertFiniteAmount(value);

  return decimalFormatter.format(value);
}

/** Formats a percentage with at most one decimal place. */
export function formatPercent(value: number): string {
  assertFiniteAmount(value);

  return `${decimalFormatter.format(value)}%`;
}
