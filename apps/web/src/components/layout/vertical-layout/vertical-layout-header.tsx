'use client';

import { SidebarTrigger } from '@/components/ui/sidebar';
import { FullscreenToggle } from '@/components/layout/full-screen-toggle';
import { ModeDropdown } from '@/components/layout/mode-dropdown';
import { UserDropdown } from '@/components/layout/user-dropdown';
import { ToggleMobileSidebar } from '../toggle-mobile-sidebar';

export function VerticalLayoutHeader() {
  return (
    <header className="bg-background border-sidebar-border sticky top-0 z-50 w-full border-b">
      <div className="container flex h-14 items-center justify-between gap-4">
        <ToggleMobileSidebar />
        <div className="flex grow justify-end gap-2">
          <SidebarTrigger className="hidden lg:me-auto lg:flex" />
          <FullscreenToggle />
          <ModeDropdown />
          <UserDropdown />
        </div>
      </div>
    </header>
  );
}
