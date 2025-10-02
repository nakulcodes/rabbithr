'use client';

import Image from 'next/image';
import Link from 'next/link';

import { FullscreenToggle } from '@/components/layout/full-screen-toggle';
import { ModeDropdown } from '@/components/layout/mode-dropdown';
import { UserDropdown } from '@/components/layout/user-dropdown';
import { ToggleMobileSidebar } from '../toggle-mobile-sidebar';
import { BRAND } from '@/lib/constants';

export function BottomBarHeader() {
  return (
    <div className="container flex h-14 items-center justify-between gap-4">
      <ToggleMobileSidebar />
      <Link href="/" className="text-foreground hidden font-black lg:flex">
        <Image
          src="/images/icons/shadboard.svg"
          alt=""
          height={24}
          width={24}
          className="dark:invert"
        />
        <span>{BRAND.shortName}</span>
      </Link>
      <div className="flex gap-2">
        <FullscreenToggle />
        <ModeDropdown />
        <UserDropdown />
      </div>
    </div>
  );
}
