import { z } from 'zod';

function requiredInteger(label: string) {
  return z
    .string()
    .trim()
    .min(1, `${label} wajib diisi.`)
    .refine((value) => /^\d+$/.test(value), `${label} harus berupa angka bulat.`)
    .transform(Number);
}

function requiredDecimal(label: string) {
  return z
    .string()
    .trim()
    .min(1, `${label} wajib diisi.`)
    .refine(
      (value) => /^\d+(?:[.,]\d{1,2})?$/.test(value),
      `${label} harus berupa angka dengan maksimal dua desimal.`,
    )
    .transform((value) => Number(value.replace(',', '.')));
}

const idSchema = z.string().min(1, 'Data tidak valid.');

export const crewTripReportSchema = z.object({
  tripId: idSchema,
  passengerCount: requiredInteger('Jumlah penumpang')
    .refine((value) => value <= 999, 'Jumlah penumpang maksimal 999 orang.')
    .refine((value) => Number.isSafeInteger(value), 'Jumlah penumpang tidak valid.'),
  fuelLiters: requiredDecimal('Volume BBM')
    .refine((value) => value > 0, 'Volume BBM harus lebih dari 0 liter.')
    .refine((value) => value <= 10_000, 'Volume BBM maksimal 10.000 liter.'),
  fuelAmount: requiredInteger('Biaya BBM')
    .refine((value) => value > 0, 'Biaya BBM harus lebih dari 0.')
    .refine((value) => value <= 1_000_000_000, 'Biaya BBM terlalu besar.'),
});

export const otherExpenseSchema = z.object({
  tripId: idSchema,
  description: z
    .string()
    .trim()
    .min(3, 'Keterangan pengeluaran minimal 3 karakter.')
    .max(200, 'Keterangan pengeluaran maksimal 200 karakter.'),
  amount: requiredInteger('Nominal pengeluaran')
    .refine((value) => value > 0, 'Nominal pengeluaran harus lebih dari 0.')
    .refine((value) => value <= 1_000_000_000, 'Nominal pengeluaran terlalu besar.'),
});

export const voidExpenseSchema = z.object({
  tripId: idSchema,
  expenseId: idSchema,
});

export type CrewTripReportInput = z.infer<typeof crewTripReportSchema>;
export type OtherExpenseInput = z.infer<typeof otherExpenseSchema>;
export type VoidExpenseInput = z.infer<typeof voidExpenseSchema>;
