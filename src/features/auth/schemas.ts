import { z } from 'zod';

export const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, 'Username wajib diisi.')
    .max(50, 'Username maksimal 50 karakter.')
    .transform((value) => value.toLowerCase()),
  password: z.string().min(1, 'Password wajib diisi.').max(200, 'Password maksimal 200 karakter.'),
});

export type LoginInput = z.infer<typeof loginSchema>;
