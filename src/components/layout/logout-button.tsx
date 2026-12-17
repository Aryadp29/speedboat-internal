import type { ComponentProps } from 'react';

import { LogOut } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { logoutAction } from '@/features/auth/actions';
import { cn } from '@/lib/utils';

type ButtonProps = ComponentProps<typeof Button>;

interface LogoutButtonProps {
  className?: string;
  buttonClassName?: string;
  variant?: ButtonProps['variant'];
  size?: ButtonProps['size'];
  iconOnly?: boolean;
}

export function LogoutButton({
  className,
  buttonClassName,
  variant = 'ghost',
  size = 'default',
  iconOnly = false,
}: LogoutButtonProps) {
  return (
    <form action={logoutAction} className={cn(iconOnly ? 'shrink-0' : 'w-full', className)}>
      <Button
        type="submit"
        variant={variant}
        size={size}
        aria-label={iconOnly ? 'Keluar' : undefined}
        className={cn(iconOnly ? undefined : 'w-full justify-start gap-2', buttonClassName)}
      >
        <LogOut aria-hidden="true" />
        {iconOnly ? null : <span>Keluar</span>}
      </Button>
    </form>
  );
}
