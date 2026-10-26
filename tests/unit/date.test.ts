import { describe, expect, it } from 'vitest';

import {
  addDays,
  combineWibDateAndTime,
  formatDateOnly,
  formatDateOnlyFull,
  formatDateOnlyLong,
  formatWibDateTimeLocal,
  formatWibTime,
  getDateOnlyWeekday,
  getWibDateOnly,
  parseDateOnly,
  parseWibDateTimeLocal,
} from '@/lib/date';

describe('date helpers', () => {
  it('parses and formats date-only values without shifting the day', () => {
    const date = parseDateOnly('2026-10-26');

    expect(date.toISOString()).toBe('2026-10-26T00:00:00.000Z');
    expect(formatDateOnly(date)).toBe('2026-10-26');
  });

  it('rejects impossible calendar dates', () => {
    expect(() => parseDateOnly('2026-02-30')).toThrow('Tanggal tidak valid');
    expect(() => parseDateOnly('26-10-2026')).toThrow('Tanggal tidak valid');
  });

  it('adds days across a month boundary', () => {
    expect(formatDateOnly(addDays(parseDateOnly('2026-10-31'), 1))).toBe('2026-11-01');
  });

  it('reads the weekday from a date-only value', () => {
    expect(getDateOnlyWeekday(parseDateOnly('2026-10-26'))).toBe(1);
    expect(getDateOnlyWeekday(parseDateOnly('2026-11-01'))).toBe(0);
  });

  it('derives the WIB date from an absolute timestamp', () => {
    const date = getWibDateOnly(new Date('2026-10-26T17:30:00.000Z'));

    expect(formatDateOnly(date)).toBe('2026-10-27');
  });

  it('combines a date with WIB time using the fixed UTC+7 offset', () => {
    const date = combineWibDateAndTime(parseDateOnly('2026-10-26'), '06:00');

    expect(date.toISOString()).toBe('2026-10-25T23:00:00.000Z');
    expect(formatWibTime(date)).toBe('06:00');
  });

  it('rejects invalid times', () => {
    expect(() => combineWibDateAndTime(parseDateOnly('2026-10-26'), '24:00')).toThrow(
      'Jam tidak valid',
    );
  });

  it('formats a date-only value for Indonesian display without shifting the day', () => {
    expect(formatDateOnlyLong(parseDateOnly('2026-10-26'))).toBe('26 Okt 2026');
    expect(formatDateOnlyFull(parseDateOnly('2026-10-26'))).toBe('Senin, 26 Oktober 2026');
  });

  it('parses and formats a WIB datetime-local value', () => {
    const date = parseWibDateTimeLocal('2026-10-26T06:00');

    expect(date.toISOString()).toBe('2026-10-25T23:00:00.000Z');
    expect(formatWibDateTimeLocal(date)).toBe('2026-10-26T06:00');
  });

  it('rejects a datetime-local value outside the expected WIB format', () => {
    expect(() => parseWibDateTimeLocal('2026-10-26 06:00')).toThrow('Tanggal dan jam tidak valid');
    expect(() => parseWibDateTimeLocal('2026-10-26T24:00')).toThrow('Tanggal dan jam tidak valid');
  });
});
