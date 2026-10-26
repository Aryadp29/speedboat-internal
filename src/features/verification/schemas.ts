import { z } from 'zod';

const tripIdSchema = z.string().min(1, 'Trip tidak valid.');

export const verifyTripSchema = z.object({
  tripId: tripIdSchema,
});

export const returnTripSchema = z.object({
  tripId: tripIdSchema,
  notes: z
    .string()
    .trim()
    .min(3, 'Catatan pengembalian minimal 3 karakter.')
    .max(1000, 'Catatan pengembalian maksimal 1.000 karakter.'),
});

export type VerifyTripInput = z.infer<typeof verifyTripSchema>;
export type ReturnTripInput = z.infer<typeof returnTripSchema>;
