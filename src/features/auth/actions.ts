'use server';

import { redirect } from 'next/navigation';

import { loginSchema } from '@/features/auth/schemas';
import type { LoginState } from '@/features/auth/types';
import { authenticateUser } from '@/server/auth/authenticate';
import { getCurrentUser } from '@/server/auth/guard';
import {
  checkLoginRateLimit,
  clearUserLoginFailures,
  recordLoginFailure,
} from '@/server/auth/rate-limit';
import { getClientIp } from '@/server/auth/request';
import { getRoleHome } from '@/server/auth/roles';
import { clearSessionCookie, setSessionCookie } from '@/server/auth/session';
import { recordAuditLog } from '@/server/audit';

export async function loginAction(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const usernameValue = formData.get('username');
  const passwordValue = formData.get('password');
  const parsed = loginSchema.safeParse({
    username: typeof usernameValue === 'string' ? usernameValue : '',
    password: typeof passwordValue === 'string' ? passwordValue : '',
  });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { username, password } = parsed.data;
  const clientIp = await getClientIp();
  const rateLimit = checkLoginRateLimit(clientIp, username);

  if (!rateLimit.allowed) {
    const retryAfterMinutes = Math.max(1, Math.ceil(rateLimit.retryAfterMs / 60_000));

    return {
      message: `Terlalu banyak percobaan masuk. Coba lagi dalam ${retryAfterMinutes} menit.`,
    };
  }

  const user = await authenticateUser(username, password);

  if (!user) {
    recordLoginFailure(clientIp, username);

    return {
      message: 'Username atau password salah.',
    };
  }

  clearUserLoginFailures(clientIp, username);
  await recordAuditLog({
    userId: user.id,
    action: 'auth.login',
    entity: 'user',
    entityId: user.id,
    metadata: { username },
  });
  await setSessionCookie(user.id);

  redirect(getRoleHome(user.role));
}

export async function logoutAction(): Promise<void> {
  const user = await getCurrentUser().catch(() => null);

  if (user) {
    await recordAuditLog({
      userId: user.id,
      action: 'auth.logout',
      entity: 'user',
      entityId: user.id,
    });
  }

  await clearSessionCookie();
  redirect('/login');
}
