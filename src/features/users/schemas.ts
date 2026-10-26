import { z } from 'zod';

const nameSchema = z
  .string()
  .trim()
  .min(2, 'Nama minimal 2 karakter.')
  .max(100, 'Nama maksimal 100 karakter.');

const usernameSchema = z
  .string()
  .trim()
  .min(3, 'Username minimal 3 karakter.')
  .max(50, 'Username maksimal 50 karakter.')
  .regex(
    /^[a-z0-9._-]+$/i,
    'Username hanya boleh berisi huruf, angka, titik, garis bawah, atau tanda hubung.',
  )
  .transform((value) => value.toLowerCase());

const phoneSchema = z
  .string()
  .trim()
  .max(20, 'Nomor telepon maksimal 20 karakter.')
  .transform((value) => (value.length > 0 ? value : null))
  .refine(
    (value) => value === null || /^[0-9+()\-\s]{8,20}$/.test(value),
    'Nomor telepon tidak valid.',
  );

const roleSchema = z
  .string()
  .refine(
    (value): value is 'owner' | 'sopir' | 'abk' =>
      value === 'owner' || value === 'sopir' || value === 'abk',
    'Role tidak valid.',
  );

const passwordSchema = z
  .string()
  .min(8, 'Password minimal 8 karakter.')
  .max(72, 'Password maksimal 72 karakter.');

const optionalPasswordSchema = z
  .string()
  .max(72, 'Password maksimal 72 karakter.')
  .refine((value) => value.length === 0 || value.length >= 8, 'Password minimal 8 karakter.');

export const createUserSchema = z
  .object({
    name: nameSchema,
    username: usernameSchema,
    role: roleSchema,
    phone: phoneSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Konfirmasi password tidak sama.',
  });

export const updateUserSchema = z
  .object({
    id: z.string().min(1, 'Akun tidak valid.'),
    name: nameSchema,
    username: usernameSchema,
    role: roleSchema,
    phone: phoneSchema,
    active: z.boolean(),
    password: optionalPasswordSchema,
    confirmPassword: z.string(),
  })
  .refine(
    (data) =>
      (data.password.length === 0 && data.confirmPassword.length === 0) ||
      data.password === data.confirmPassword,
    {
      path: ['confirmPassword'],
      message: 'Konfirmasi password tidak sama.',
    },
  );

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
