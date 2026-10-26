import { z } from 'zod';

import { parseWibDateTimeLocal } from '@/lib/date';

const wibDateTimeLocalSchema = z
  .string()
  .min(1, 'Waktu wajib diisi.')
  .refine((value) => {
    try {
      parseWibDateTimeLocal(value);
      return true;
    } catch {
      return false;
    }
  }, 'Format tanggal dan jam tidak valid.')
  .transform((value) => parseWibDateTimeLocal(value));

export const assignVoyageSchema = z
  .object({
    voyageId: z.string().min(1, 'Pelayaran tidak valid.'),
    vesselId: z.string().min(1, 'Kapal wajib dipilih.'),
    driverId: z.string().min(1, 'Sopir wajib dipilih.'),
    crewIds: z
      .array(z.string().min(1, 'ABK tidak valid.'))
      .min(2, 'Pilih 2–3 ABK untuk pelayaran ini.')
      .max(3, 'Maksimal 3 ABK untuk setiap pelayaran.')
      .refine((ids) => new Set(ids).size === ids.length, 'ABK tidak boleh dipilih dua kali.'),
    recorderId: z.string().min(1, 'Pencatat wajib dipilih.'),
  })
  .superRefine((data, context) => {
    if (!data.crewIds.includes(data.recorderId)) {
      context.addIssue({
        code: 'custom',
        message: 'Pencatat harus termasuk ABK yang dipilih.',
        path: ['recorderId'],
      });
    }
  });

export const driverTripReportSchema = z
  .object({
    tripId: z.string().min(1, 'Trip tidak valid.'),
    actualDeparture: wibDateTimeLocalSchema,
    actualArrival: wibDateTimeLocalSchema,
    issueNotes: z
      .string()
      .trim()
      .max(1000, 'Catatan kendala maksimal 1.000 karakter.')
      .transform((value) => (value.length > 0 ? value : null)),
  })
  .superRefine((data, context) => {
    if (
      data.actualDeparture instanceof Date &&
      data.actualArrival instanceof Date &&
      data.actualArrival.getTime() <= data.actualDeparture.getTime()
    ) {
      context.addIssue({
        code: 'custom',
        message: 'Waktu tiba harus setelah waktu berangkat.',
        path: ['actualArrival'],
      });
    }
  });

export type AssignVoyageInput = z.infer<typeof assignVoyageSchema>;
export type DriverTripReportInput = z.infer<typeof driverTripReportSchema>;
