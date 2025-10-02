'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown } from 'lucide-react';

import type {
  NavigationNestedItem,
  NavigationRootItem,
} from '@template/shared/client';

import { navigationsData } from '@/data/navigations';

import { isActivePathname } from '@/lib/utils';

import { useSettings } from '@/common/hooks/use-settings';
import { useRbac } from '@/modules/auth/hooks/use-rbac';
import { useAuth } from '@/modules/auth/hooks/use-auth';
import { Badge } from '@/components/ui/badge';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  Sidebar as SidebarWrapper,
  useSidebar,
} from '@/components/ui/sidebar';
import { DynamicIcon } from '@/components/dynamic-icon';
import { CommandMenu } from './command-menu';
import { BRAND } from '@/lib/constants';

export function Sidebar() {
  const pathname = usePathname();
  const { openMobile, setOpenMobile, isMobile } = useSidebar();
  const { settings } = useSettings();
  const { hasAnyPermission } = useRbac();
  const { user } = useAuth();

  const isHoizontalAndDesktop = settings.layout === 'horizontal' && !isMobile;

  // If the layout is horizontal and not on mobile, don't render the sidebar. (We use a menubar for horizontal layout navigation.)
  if (isHoizontalAndDesktop) return null;

  // Check if user has permission to view a menu item
  const hasPermissionForItem = (
    item: NavigationRootItem | NavigationNestedItem,
  ): boolean => {
    // Super admins have access to everything
    if (user?.isSuperAdmin) {
      return true;
    }

    if (
      !('permissions' in item) ||
      !item.permissions ||
      item.permissions.length === 0
    ) {
      return true; // No permissions required
    }

    return hasAnyPermission(
      item.permissions.map((permission) => {
        const [resource, action] = permission.split(':');
        return { resource, action, permission };
      }),
    );
  };

  const renderMenuItem = (item: NavigationRootItem | NavigationNestedItem) => {
    // Check if user has permission to view this item
    if (!hasPermissionForItem(item)) {
      return null;
    }

    // If the item has nested items, render it with a collapsible dropdown.
    if (item.items) {
      // Filter visible sub-items
      const visibleSubItems = item.items.filter(hasPermissionForItem);

      // Don't render the group if no sub-items are visible
      if (visibleSubItems.length === 0) {
        return null;
      }

      return (
        <Collapsible className="group/collapsible">
          <CollapsibleTrigger asChild>
            <SidebarMenuButton className="w-full justify-between [&[data-state=open]>svg]:rotate-180">
              <span className="flex items-center">
                {'iconName' in item && (
                  <DynamicIcon name={item.iconName} className="me-2 h-4 w-4" />
                )}
                <span>{item.title}</span>
                {'label' in item && (
                  <Badge variant="secondary" className="me-2">
                    {item.label}
                  </Badge>
                )}
              </span>
              <ChevronDown className="text-muted-foreground h-4 w-4 shrink-0 transition-transform duration-200" />
            </SidebarMenuButton>
          </CollapsibleTrigger>
          <CollapsibleContent className="data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down overflow-hidden">
            <SidebarMenuSub>
              {visibleSubItems.map((subItem: NavigationNestedItem) => (
                <SidebarMenuItem key={subItem.title}>
                  {renderMenuItem(subItem)}
                </SidebarMenuItem>
              ))}
            </SidebarMenuSub>
          </CollapsibleContent>
        </Collapsible>
      );
    }

    // Otherwise, render the item with a link.
    if ('href' in item) {
      const isActive = isActivePathname(item.href, pathname);

      return (
        <SidebarMenuButton
          isActive={isActive}
          onClick={() => setOpenMobile(!openMobile)}
          asChild
        >
          <Link href={item.href}>
            {'iconName' in item && (
              <DynamicIcon name={item.iconName} className="h-4 w-4" />
            )}
            <span>{item.title}</span>
            {'label' in item && <Badge variant="secondary">{item.label}</Badge>}
          </Link>
        </SidebarMenuButton>
      );
    }
  };

  return (
    <SidebarWrapper side="left">
      <SidebarHeader>
        <Link
          href="/"
          className="text-sidebar-foreground mb-2 flex w-fit p-2 pb-0 font-black"
          onClick={() => isMobile && setOpenMobile(!openMobile)}
        >
          <span>{BRAND.shortName}</span>
        </Link>
        <CommandMenu buttonClassName="max-w-full" />
      </SidebarHeader>
      <ScrollArea>
        <SidebarContent className="gap-0">
          {navigationsData.map((nav) => {
            // Filter visible navigation items
            const visibleItems = nav.items.filter(hasPermissionForItem);

            // Don't render the group if no items are visible
            if (visibleItems.length === 0) {
              return null;
            }

            return (
              <SidebarGroup key={nav.title}>
                <SidebarGroupLabel>{nav.title}</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {visibleItems.map((item) => (
                      <SidebarMenuItem key={item.title}>
                        {renderMenuItem(item)}
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            );
          })}
        </SidebarContent>
      </ScrollArea>
    </SidebarWrapper>
  );
}
