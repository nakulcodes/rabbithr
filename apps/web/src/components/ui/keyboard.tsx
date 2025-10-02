import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

export function Keyboard({
  className,
  children,
  ...props
}: ComponentProps<'kbd'>) {
  return (
    <kbd
      data-slot="keyboard"
      className={cn(
        'bg-muted text-muted-foreground pointer-events-none inline-flex h-5 items-center gap-x-1 rounded-sm border px-1.5 font-mono text-sm select-none',
        "before:content-['⌘']",
        className,
      )}
      {...props}
    >
      {children}
    </kbd>
  );
}
