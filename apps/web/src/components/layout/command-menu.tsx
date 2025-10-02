'use client';

import { Fragment, useCallback, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, Search } from 'lucide-react';

import type {
  NavigationNestedItem,
  NavigationRootItem,
} from '@template/shared/client';
import type { DialogProps } from '@radix-ui/react-dialog';

import { navigationsData } from '@/data/navigations';

import { cn, isActivePathname } from '@/lib/utils';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { DialogTitle } from '@/components/ui/dialog';
import { Keyboard } from '@/components/ui/keyboard';
import { ScrollArea } from '@/components/ui/scroll-area';
import { DynamicIcon } from '@/components/dynamic-icon';

interface CommandMenuProps extends DialogProps {
  buttonClassName?: string;
}

export function CommandMenu({ buttonClassName, ...props }: CommandMenuProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || e.key === '/') {
        if (
          (e.target instanceof HTMLElement && e.target.isContentEditable) ||
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLTextAreaElement ||
          e.target instanceof HTMLSelectElement
        ) {
          return;
        }

        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener('keydown', down);
    return () => {
      document.removeEventListener('keydown', down);
    };
  }, []);

  const runCommand = useCallback((command: () => unknown) => {
    setOpen(false);
    command();
  }, []);

  const renderMenuItem = (item: NavigationRootItem | NavigationNestedItem) => {
    // If the item has nested items, render it with a collapsible dropdown.
    if (item.items) {
      return (
        <Collapsible key={item.title} className="group/collapsible">
          <CommandItem
            asChild
            className="data-[selected=true]:bg-sidebar-accent data-[selected=true]:text-sidebar-accent-foreground"
          >
            <CollapsibleTrigger className="flex w-full items-center justify-between gap-2 px-2 py-1.5 [&[data-state=open]>svg]:rotate-180">
              <span className="flex items-center gap-2">
                {'iconName' in item && (
                  <DynamicIcon name={item.iconName} className="h-4 w-4" />
                )}
                <span>{item.title}</span>
                {'label' in item && (
                  <Badge variant="secondary">{item.label}</Badge>
                )}
              </span>
              <ChevronDown className="text-sidebar-foreground/60 h-4 w-4 shrink-0 transition-transform duration-200" />
            </CollapsibleTrigger>
          </CommandItem>
          <CollapsibleContent className="data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down space-y-1 overflow-hidden">
            {item.items.map((subItem: NavigationNestedItem) =>
              renderMenuItem(subItem),
            )}
          </CollapsibleContent>
        </Collapsible>
      );
    }

    // Otherwise, render the item with a link.
    if ('href' in item) {
      const isActive = isActivePathname(item.href, pathname);

      return (
        <CommandItem
          key={item.title}
          onSelect={() => {
            runCommand(() => {
              router.push(item.href);
            });
          }}
          className={cn(
            'data-[selected=true]:bg-sidebar-accent data-[selected=true]:text-sidebar-accent-foreground flex items-center gap-2 px-2 py-1.5',
            isActive && 'bg-sidebar-accent text-sidebar-accent-foreground',
          )}
        >
          {'iconName' in item ? (
            <DynamicIcon name={item.iconName} />
          ) : (
            <DynamicIcon name="Circle" />
          )}
          <span>{item.title}</span>
          {item.label && <Badge variant="secondary">{item.label}</Badge>}
        </CommandItem>
      );
    }
  };

  return (
    <>
      <Button
        variant="outline"
        size="lg"
        className={cn(
          'bg-sidebar-background border-sidebar-border hover:bg-sidebar-accent text-sidebar-foreground w-full max-w-64 justify-start rounded-md border-2 px-3',
          buttonClassName,
        )}
        onClick={() => {
          setOpen(true);
        }}
        {...props}
      >
        <Search className="text-sidebar-foreground/70 me-2 h-4 w-4" />
        <span className="text-sidebar-foreground/80">Search...</span>
        <Keyboard className="ms-auto">K</Keyboard>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen} {...props}>
        <DialogTitle className="sr-only">Search Menu</DialogTitle>
        <CommandInput
          placeholder="Type a command or search..."
          className="border-sidebar-border"
        />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <ScrollArea className="h-[300px] max-h-[300px]">
            {navigationsData.map((nav) => (
              <CommandGroup
                key={nav.title}
                heading={nav.title}
                className="[&_[cmdk-group-items]]:space-y-1"
              >
                {nav.items.map((item) => (
                  <Fragment key={item.title}>{renderMenuItem(item)}</Fragment>
                ))}
              </CommandGroup>
            ))}
          </ScrollArea>
        </CommandList>
      </CommandDialog>
    </>
  );
}
