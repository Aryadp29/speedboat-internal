import { z } from 'zod';

import { parseDateOnly } from '@/lib/date';

const dateOnlySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal tidak valid.')
  .refine((value) => {
    try {
      parseDateOnly(value);
      return true;
    } catch {
      return false;
    }
  }, 'Tanggal tidak valid.');

function requiredInteger(label: string) {
  return z
    .string()
    .trim()
    .min(1, `${label} wajib diisi.`)
    .refine((value) => /^\d+$/.test(value), `${label} harus berupa angka bulat.`)
    .transform(Number);
}

const optionalIdSchema = z
  .string()
  .trim()
  .max(100, 'Trip sumber tidak valid.')
  .transform((value) => (value.length > 0 ? value : null));

const maintenanceFields = {
  vesselId: z.string().min(1, 'Kapal wajib dipilih.'),
  date: dateOnlySchema,
  serviceType: z
    .string()
    .trim()
    .min(3, 'Jenis perawatan minimal 3 karakter.')
    .max(100, 'Jenis perawatan maksimal 100 karakter.'),
  cost: requiredInteger('Biaya perawatan').refine(
    (value) => value <= 1_000_000_000,
    'Biaya perawatan terlalu besar.',
  ),
  description: z
    .string()
    .trim()
    .max(1000, 'Keterangan maksimal 1.000 karakter.')
    .transform((value) => (value.length > 0 ? value : null)),
  sourceTripId: optionalIdSchema,
};

export const createMaintenanceSchema = z.object(maintenanceFields);

export const updateMaintenanceSchema = z.object({
  id: z.string().min(1, 'Data perawatan tidak valid.'),
  ...maintenanceFields,
});

export type CreateMaintenanceInput = z.infer<typeof createMaintenanceSchema>;
export type UpdateMaintenanceInput = z.infer<typeof updateMaintenanceSchema>;
