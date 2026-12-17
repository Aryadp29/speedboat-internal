export const DEFAULT_MAX_UPLOAD_SIZE_MB = 5;

/** Database storage dipakai saat filesystem hosting read-only (mis. Vercel). */
export function isDatabaseReceiptStorage(
  value: string | undefined = process.env.RECEIPT_STORAGE,
): boolean {
  const normalized = value?.trim().toLowerCase();

  return normalized === 'database' || normalized === 'db';
}

export interface ReceiptFileType {
  extension: 'jpg' | 'png' | 'webp' | 'pdf';
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp' | 'application/pdf';
}

const RECEIPT_FILE_TYPES: Record<ReceiptFileType['extension'], ReceiptFileType> = {
  jpg: { extension: 'jpg', mimeType: 'image/jpeg' },
  png: { extension: 'png', mimeType: 'image/png' },
  webp: { extension: 'webp', mimeType: 'image/webp' },
  pdf: { extension: 'pdf', mimeType: 'application/pdf' },
};

function startsWith(bytes: Uint8Array, signature: number[]): boolean {
  return signature.every((value, index) => bytes[index] === value);
}

function asciiAt(bytes: Uint8Array, start: number, value: string): boolean {
  return [...value].every((character, index) => bytes[start + index] === character.charCodeAt(0));
}

/**
 * Detects a receipt from its bytes, not from the browser-provided MIME type.
 * The browser value can be spoofed, so the stored type follows the signature.
 */
export function detectReceiptFileType(bytes: Uint8Array): ReceiptFileType | null {
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) {
    return RECEIPT_FILE_TYPES.jpg;
  }

  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return RECEIPT_FILE_TYPES.png;
  }

  if (asciiAt(bytes, 0, 'RIFF') && asciiAt(bytes, 8, 'WEBP')) {
    return RECEIPT_FILE_TYPES.webp;
  }

  if (asciiAt(bytes, 0, '%PDF-')) {
    return RECEIPT_FILE_TYPES.pdf;
  }

  return null;
}

/** Reads the upload limit from the environment and falls back to 5 MB when invalid. */
export function getMaxUploadSizeMb(
  value: string | undefined = process.env.MAX_UPLOAD_SIZE_MB,
): number {
  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return DEFAULT_MAX_UPLOAD_SIZE_MB;
  }

  return parsed;
}

export function getMaxUploadSizeBytes(value?: string): number {
  return Math.floor(getMaxUploadSizeMb(value) * 1024 * 1024);
}

export function formatUploadLimit(megabytes: number): string {
  return `${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(megabytes)} MB`;
}
