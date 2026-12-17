import { describe, expect, it } from 'vitest';

import {
  DEFAULT_MAX_UPLOAD_SIZE_MB,
  detectReceiptFileType,
  getMaxUploadSizeBytes,
  getMaxUploadSizeMb,
  isDatabaseReceiptStorage,
} from '@/features/expenses/receipt-rules';

describe('receipt file detection', () => {
  it('detects JPEG, PNG, WebP, and PDF from file signatures', () => {
    expect(detectReceiptFileType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))?.extension).toBe('jpg');
    expect(
      detectReceiptFileType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]))
        ?.extension,
    ).toBe('png');

    const webp = new Uint8Array(12);
    webp.set(
      [...'RIFF'].map((character) => character.charCodeAt(0)),
      0,
    );
    webp.set(
      [...'WEBP'].map((character) => character.charCodeAt(0)),
      8,
    );
    expect(detectReceiptFileType(webp)?.extension).toBe('webp');

    expect(
      detectReceiptFileType(
        new Uint8Array([...'%PDF-1.7'].map((character) => character.charCodeAt(0))),
      )?.extension,
    ).toBe('pdf');
  });

  it('rejects SVG and plain text uploads', () => {
    const svg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"></svg>');
    const text = new TextEncoder().encode('not a receipt');

    expect(detectReceiptFileType(svg)).toBeNull();
    expect(detectReceiptFileType(text)).toBeNull();
  });
});

describe('receipt upload limit', () => {
  it('reads a positive value from the environment', () => {
    expect(getMaxUploadSizeMb('2.5')).toBe(2.5);
    expect(getMaxUploadSizeBytes('2')).toBe(2 * 1024 * 1024);
  });

  it('falls back to the default when the value is missing or invalid', () => {
    expect(getMaxUploadSizeMb(undefined)).toBe(DEFAULT_MAX_UPLOAD_SIZE_MB);
    expect(getMaxUploadSizeMb('0')).toBe(DEFAULT_MAX_UPLOAD_SIZE_MB);
    expect(getMaxUploadSizeMb('abc')).toBe(DEFAULT_MAX_UPLOAD_SIZE_MB);
  });
});

describe('receipt storage mode', () => {
  it('uses database storage only when explicitly configured', () => {
    expect(isDatabaseReceiptStorage('database')).toBe(true);
    expect(isDatabaseReceiptStorage(' DB ')).toBe(true);
    expect(isDatabaseReceiptStorage('filesystem')).toBe(false);
    expect(isDatabaseReceiptStorage(undefined)).toBe(false);
  });
});
