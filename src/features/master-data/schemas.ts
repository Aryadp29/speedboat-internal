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

const vesselStatusSchema = z
  .string()
  .refine(
    (value): value is 'aktif' | 'perawatan' => value === 'aktif' || value === 'perawatan',
    'Status kapal tidak valid.',
  );

const directionSchema = z
  .string()
  .refine(
    (value): value is 'berangkat' | 'pulang' => value === 'berangkat' || value === 'pulang',
    'Arah pelayaran tidak valid.',
  );

const vesselFields = {
  name: z
    .string()
    .trim()
    .min(2, 'Nama kapal minimal 2 karakter.')
    .max(100, 'Nama kapal maksimal 100 karakter.'),
  capacity: z.coerce
    .number()
    .int('Kapasitas harus berupa bilangan bulat.')
    .min(1, 'Kapasitas minimal 1 penumpang.')
    .max(500, 'Kapasitas maksimal 500 penumpang.'),
  status: vesselStatusSchema,
  documentExpiryDate: dateOnlySchema,
};

const routeFields = {
  origin: z
    .string()
    .trim()
    .min(2, 'Asal minimal 2 karakter.')
    .max(100, 'Asal maksimal 100 karakter.'),
  destination: z
    .string()
    .trim()
    .min(2, 'Tujuan minimal 2 karakter.')
    .max(100, 'Tujuan maksimal 100 karakter.'),
  fare: z.coerce
    .number()
    .int('Tarif harus berupa bilangan bulat.')
    .min(1, 'Tarif minimal Rp 1.')
    .max(100_000_000, 'Tarif maksimal Rp 100.000.000.'),
};

const scheduleFields = {
  routeId: z.string().min(1, 'Rute wajib dipilih.'),
  departureTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Jam harus dalam format HH:MM.'),
  voyageNumber: z.coerce
    .number()
    .int('Nomor voyage harus berupa bilangan bulat.')
    .min(1, 'Nomor voyage minimal 1.')
    .max(20, 'Nomor voyage maksimal 20.'),
  direction: directionSchema,
};

export const createVesselSchema = z.object(vesselFields);
export const updateVesselSchema = z.object({
  id: z.string().min(1, 'Kapal tidak valid.'),
  ...vesselFields,
});

export const createRouteSchema = z
  .object(routeFields)
  .refine((data) => data.origin.toLowerCase() !== data.destination.toLowerCase(), {
    path: ['destination'],
    message: 'Asal dan tujuan harus berbeda.',
  });

export const updateRouteSchema = z
  .object({
    id: z.string().min(1, 'Rute tidak valid.'),
    ...routeFields,
  })
  .refine((data) => data.origin.toLowerCase() !== data.destination.toLowerCase(), {
    path: ['destination'],
    message: 'Asal dan tujuan harus berbeda.',
  });

export const createScheduleSchema = z.object(scheduleFields);
export const updateScheduleSchema = z.object({
  id: z.string().min(1, 'Jadwal tidak valid.'),
  ...scheduleFields,
});

export type CreateVesselInput = z.infer<typeof createVesselSchema>;
export type UpdateVesselInput = z.infer<typeof updateVesselSchema>;
export type CreateRouteInput = z.infer<typeof createRouteSchema>;
export type UpdateRouteInput = z.infer<typeof updateRouteSchema>;
export type CreateScheduleInput = z.infer<typeof createScheduleSchema>;
export type UpdateScheduleInput = z.infer<typeof updateScheduleSchema>;
