'use client';

import * as React from 'react';
import { Check, ChevronsUpDown, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';

export interface SearchableSelectItem {
  value: string;
  label: string;
}

interface SearchableSelectProps {
  items: SearchableSelectItem[];
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  className?: string;
  disabled?: boolean;
  width?: string;
}

export function SearchableSelect({
  items,
  value,
  onValueChange,
  placeholder = 'Select item...',
  searchPlaceholder = 'Search...',
  emptyText = 'No item found.',
  className,
  disabled = false,
  width = 'w-[200px]',
}: SearchableSelectProps) {
  const [open, setOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Filter items based on search query
  const filteredItems = React.useMemo(() => {
    if (!searchQuery) return items;
    return items.filter((item) =>
      item.label.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [items, searchQuery]);

  // Reset search when popover closes
  React.useEffect(() => {
    if (!open) {
      setSearchQuery('');
    }
  }, [open]);

  // Focus input when popover opens
  React.useEffect(() => {
    if (open && inputRef.current) {
      // Use setTimeout to ensure the popover is fully rendered
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [open]);

  const selectedItem = items.find((item) => item.value === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(width, 'justify-between', className)}
          disabled={disabled}
        >
          {selectedItem ? selectedItem.label : placeholder}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[--radix-popover-trigger-width] p-0"
        align="start"
        side="bottom"
        avoidCollisions={true}
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <div className="flex items-center border-b px-3">
          <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
          <Input
            ref={inputRef}
            placeholder={searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="border-0 px-0 focus-visible:ring-0 focus-visible:ring-offset-0"
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setOpen(false);
              } else if (e.key === 'Enter') {
                e.preventDefault();
                if (filteredItems.length > 0) {
                  onValueChange?.(filteredItems[0].value);
                  setOpen(false);
                }
              }
            }}
          />
        </div>
        <ScrollArea className="max-h-[200px]">
          <div className="p-1">
            {filteredItems.length === 0 ? (
              <div className="text-muted-foreground px-3 py-2 text-sm">
                {emptyText}
              </div>
            ) : (
              filteredItems.map((item) => (
                <div
                  key={item.value}
                  className={cn(
                    'hover:bg-accent hover:text-accent-foreground flex cursor-pointer items-center rounded-sm px-3 py-2 text-sm',
                    value === item.value && 'bg-accent text-accent-foreground',
                  )}
                  onClick={() => {
                    onValueChange?.(item.value === value ? '' : item.value);
                    setOpen(false);
                  }}
                >
                  <span className="flex-1">{item.label}</span>
                  <Check
                    className={cn(
                      'ml-2 h-4 w-4',
                      value === item.value ? 'opacity-100' : 'opacity-0',
                    )}
                  />
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
