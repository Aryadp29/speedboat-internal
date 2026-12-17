import 'server-only';

import { randomUUID } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { serviceFailure, serviceSuccess, type ServiceResult } from '@/lib/service-result';
import { prisma } from '@/server/db';

import {
  detectReceiptFileType,
  formatUploadLimit,
  getMaxUploadSizeBytes,
  getMaxUploadSizeMb,
  isDatabaseReceiptStorage,
} from './receipt-rules';

export interface StoredReceipt {
  filename: string;
  mimeType: string;
  size: number;
}

const READABLE_CONTENT_TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
  '.svg': 'image/svg+xml',
};

export function getReceiptUploadDir(): string {
  return path.resolve(/* turbopackIgnore: true */ process.env.UPLOAD_DIR ?? './storage/receipts');
}

/** Keeps a database filename from escaping the configured upload directory. */
export function resolveReceiptStoragePath(filename: string): string | null {
  if (!filename || filename !== path.basename(filename)) {
    return null;
  }

  const uploadDir = getReceiptUploadDir();
  const fullPath = path.resolve(uploadDir, filename);

  if (!fullPath.startsWith(`${uploadDir}${path.sep}`)) {
    return null;
  }

  return fullPath;
}

export async function storeReceiptFile(file: File): Promise<ServiceResult<StoredReceipt>> {
  const maxBytes = getMaxUploadSizeBytes();
  const maxLabel = formatUploadLimit(getMaxUploadSizeMb());

  if (file.size <= 0) {
    return serviceFailure('Foto nota wajib dipilih.', 'receipt');
  }

  if (file.size > maxBytes) {
    return serviceFailure(`Ukuran foto nota maksimal ${maxLabel}.`, 'receipt');
  }

  const bytes = new Uint8Array(await file.arrayBuffer());

  if (bytes.byteLength > maxBytes) {
    return serviceFailure(`Ukuran foto nota maksimal ${maxLabel}.`, 'receipt');
  }

  const detectedType = detectReceiptFileType(bytes);

  if (!detectedType) {
    return serviceFailure('Foto nota harus berupa JPG, PNG, WebP, atau PDF yang valid.', 'receipt');
  }

  const filename = `${randomUUID()}.${detectedType.extension}`;

  if (isDatabaseReceiptStorage()) {
    await prisma.receiptFile.create({
      data: {
        filename,
        contentType: detectedType.mimeType,
        size: bytes.byteLength,
        bytes,
      },
    });

    return serviceSuccess({
      filename,
      mimeType: detectedType.mimeType,
      size: bytes.byteLength,
    });
  }

  const destination = resolveReceiptStoragePath(filename);

  if (!destination) {
    return serviceFailure('Lokasi penyimpanan foto nota tidak valid.', 'receipt');
  }

  await mkdir(getReceiptUploadDir(), { recursive: true });
  await writeFile(destination, bytes);

  return serviceSuccess({
    filename,
    mimeType: detectedType.mimeType,
    size: bytes.byteLength,
  });
}

/** Best-effort cleanup for a file that was written before a database failure. */
export async function removeStoredReceipt(filename: string): Promise<void> {
  if (isDatabaseReceiptStorage()) {
    await prisma.receiptFile.deleteMany({ where: { filename } }).catch(() => undefined);
    return;
  }

  const storagePath = resolveReceiptStoragePath(filename);

  if (!storagePath) {
    return;
  }

  await unlink(storagePath).catch(() => undefined);
}

export async function readStoredReceipt(
  filename: string,
): Promise<{ bytes: Uint8Array; contentType: string } | null> {
  if (isDatabaseReceiptStorage()) {
    const stored = await prisma.receiptFile.findUnique({ where: { filename } }).catch(() => null);

    if (!stored) {
      return null;
    }

    return {
      bytes: new Uint8Array(stored.bytes),
      contentType: stored.contentType,
    };
  }

  const storagePath = resolveReceiptStoragePath(filename);

  if (!storagePath) {
    return null;
  }

  try {
    const bytes = await readFile(/* turbopackIgnore: true */ storagePath);
    const extension = path.extname(filename).toLowerCase();

    return {
      bytes: new Uint8Array(bytes),
      contentType: READABLE_CONTENT_TYPES[extension] ?? 'application/octet-stream',
    };
  } catch {
    return null;
  }
}
