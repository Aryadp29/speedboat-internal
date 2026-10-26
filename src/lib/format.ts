export const APP_TIME_ZONE = 'Asia/Jakarta';
export const APP_CURRENCY = 'IDR';

const numberFormatter = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 0,
});

/**
 * Format angka menjadi Rupiah tanpa desimal, mengikuti contoh di spesifikasi:
 * 1250000 -> "Rp 1.250.000".
 */
export function formatRupiah(amount: number): string {
  if (!Number.isFinite(amount)) {
    throw new RangeError('Amount must be a finite number');
  }

  return `Rp ${numberFormatter.format(amount)}`;
}
