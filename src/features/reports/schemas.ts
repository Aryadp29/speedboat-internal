import { z } from 'zod';

import { parseDateOnly } from '@/lib/date';

const dateOnlyString = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal tidak valid.')
  .refine((value) => {
    try {
      parseDateOnly(value);
      return true;
    } catch {
      return false;
    }
  }, 'Tanggal tidak valid.');

/**
 * Invalid URL parameters fall back to the page defaults instead of throwing,
 * while the report form still validates its visible inputs.
 */
export const reportFilterSchema = z.object({
  from: dateOnlyString.optional().catch(undefined),
  to: dateOnlyString.optional().catch(undefined),
  vesselId: z
    .string()
    .trim()
    .max(100, 'Kapal tidak valid.')
    .transform((value) => (value.length > 0 ? value : undefined))
    .optional()
    .catch(undefined),
});

export type ReportFilterInput = z.infer<typeof reportFilterSchema>;
