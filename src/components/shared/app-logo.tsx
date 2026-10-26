import { Ship } from 'lucide-react';

import { cn } from '@/lib/utils';

export function AppLogo({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground',
        className,
      )}
    >
      <Ship className="size-5" aria-hidden="true" />
    </div>
  );
}
