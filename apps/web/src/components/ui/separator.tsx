'use client';

import * as SeparatorPrimitive from '@radix-ui/react-separator';

import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

export function Separator({
  className,
  orientation = 'horizontal',
  decorative = true,
  ...props
}: ComponentProps<typeof SeparatorPrimitive.Root>) {
  return (
    <SeparatorPrimitive.Root
      data-slot="separator-root"
      decorative={decorative}
      orientation={orientation}
      className={cn(
        'bg-border shrink-0',
        orientation === 'horizontal' ? 'h-[1px] w-full' : 'h-full w-[1px]',
        className,
      )}
      {...props}
    />
  );
}

export function SeparatorWithText({
  className,
  orientation = 'horizontal',
  decorative = true,
  children,
  ...props
}: ComponentProps<typeof SeparatorPrimitive.Root>) {
  return (
    <div
      data-slot="separator-with-text"
      className={cn(
        'flex items-center justify-between',
        orientation === 'horizontal' ? 'w-full' : 'h-full flex-col',
        className,
      )}
    >
      <Separator
        decorative={decorative}
        orientation={orientation}
        className="shrink"
        {...props}
      />
      <span
        className={cn(
          'text-muted-foreground shrink-0 px-2 text-sm uppercase',
          orientation === 'vertical' && '-rotate-90 rtl:rotate-90',
        )}
      >
        {children}
      </span>
      <Separator
        decorative={decorative}
        orientation={orientation}
        className="shrink"
        {...props}
      />
    </div>
  );
}
