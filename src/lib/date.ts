export const WIB_TIME_ZONE = 'Asia/Jakarta';
export const WIB_UTC_OFFSET_HOURS = 7;

const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;
const DATE_TIME_LOCAL_PATTERN = /^(\d{4})-(\d{2})-(\d{2})T([01]\d|2[0-3]):([0-5]\d)$/;

/**
 * Creates a UTC-midnight Date from a `YYYY-MM-DD` string.
 * Use this for PostgreSQL `date` columns so the calendar date never shifts.
 */
export function parseDateOnly(value: string): Date {
  const match = DATE_ONLY_PATTERN.exec(value);

  if (!match) {
    throw new Error(`Tanggal tidak valid: ${value}`);
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new Error(`Tanggal tidak valid: ${value}`);
  }

  return date;
}

/** Formats a UTC-midnight Date as `YYYY-MM-DD`. */
export function formatDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Formats a UTC-midnight Date for display, for example `26 Okt 2026`. */
export function formatDateOnlyLong(date: Date): string {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/** Formats a UTC-midnight Date with its weekday, for example `Senin, 26 Oktober 2026`. */
export function formatDateOnlyFull(date: Date): string {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'UTC',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/** Adds calendar days to a date-only Date without using local time. */
export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

/** Returns 0 (Sunday) through 6 (Saturday) for a date-only Date. */
export function getDateOnlyWeekday(date: Date): number {
  return date.getUTCDay();
}

/** Returns today's calendar date in WIB as a UTC-midnight Date. */
export function getWibDateOnly(now: Date = new Date()): Date {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: WIB_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);

  const values = new Map(parts.map((part) => [part.type, part.value]));
  const year = values.get('year');
  const month = values.get('month');
  const day = values.get('day');

  if (!year || !month || !day) {
    throw new Error('Gagal membaca tanggal WIB');
  }

  return parseDateOnly(`${year}-${month}-${day}`);
}

/**
 * Combines a date-only Date and an `HH:MM` WIB time into an absolute Date.
 * WIB has no daylight saving time, so the offset is always UTC+7.
 */
export function combineWibDateAndTime(date: Date, time: string): Date {
  const match = TIME_PATTERN.exec(time);

  if (!match) {
    throw new Error(`Jam tidak valid: ${time}`);
  }

  const hour = Number(match[1]);
  const minute = Number(match[2]);

  return new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate(),
      hour - WIB_UTC_OFFSET_HOURS,
      minute,
    ),
  );
}

/** Formats an absolute Date as an `HH:MM` WIB time. */
export function formatWibTime(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: WIB_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date);
}

/**
 * Parses a browser `datetime-local` value as WIB.
 * The input must use the `YYYY-MM-DDTHH:mm` format produced by the helper below.
 */
export function parseWibDateTimeLocal(value: string): Date {
  const match = DATE_TIME_LOCAL_PATTERN.exec(value);

  if (!match) {
    throw new Error(`Tanggal dan jam tidak valid: ${value}`);
  }

  const date = parseDateOnly(`${match[1]}-${match[2]}-${match[3]}`);

  return combineWibDateAndTime(date, `${match[4]}:${match[5]}`);
}

/** Formats an absolute Date as `YYYY-MM-DDTHH:mm` in WIB for datetime-local inputs. */
export function formatWibDateTimeLocal(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: WIB_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);

  const values = new Map(parts.map((part) => [part.type, part.value]));
  const year = values.get('year');
  const month = values.get('month');
  const day = values.get('day');
  const hour = values.get('hour');
  const minute = values.get('minute');

  if (!year || !month || !day || !hour || !minute) {
    throw new Error('Gagal memformat tanggal dan jam WIB');
  }

  return `${year}-${month}-${day}T${hour}:${minute}`;
}

/** Formats an absolute Date for display in WIB, for example `26 Okt 2026, 06.10`. */
export function formatWibDateTime(date: Date): string {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: WIB_TIME_ZONE,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date);
}
