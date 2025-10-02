'use client';

import { Separator } from '@/components/ui/separator';
import { BottomBarHeader } from './bottom-bar-header';
import { TopBarHeader } from './top-bar-header';

export function HorizontalLayoutHeader() {
  return (
    <header className="bg-background border-sidebar-border sticky top-0 z-50 w-full border-b">
      <TopBarHeader />
      <Separator className="bg-sidebar-border hidden h-[0.5px] md:block" />
      <BottomBarHeader />
    </header>
  );
}
