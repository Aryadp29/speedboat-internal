import { redirect } from 'next/navigation';

import { getCurrentUser } from '@/server/auth/guard';
import { getRoleHome } from '@/server/auth/roles';

export default async function HomePage() {
  const user = await getCurrentUser();

  redirect(user ? getRoleHome(user.role) : '/login');
}
