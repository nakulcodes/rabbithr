'use client';

import * as React from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
// Button import removed (unused)

export interface InlineSearchableSelectItem {
  value: string;
  label: string;
}

interface InlineSearchableSelectProps {
  items: InlineSearchableSelectItem[];
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  className?: string;
  disabled?: boolean;
  selectedDisplayLabel?: string;
}

export function InlineSearchableSelect({
  items,
  value,
  onValueChange,
  placeholder = 'Select item...',
  searchPlaceholder = 'Search...',
  emptyText = 'No item found.',
  className,
  disabled = false,
  selectedDisplayLabel,
}: InlineSearchableSelectProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const containerRef = React.useRef<HTMLDivElement>(null);

  // Filter items based on search query
  const filteredItems = React.useMemo(() => {
    if (!searchQuery) return items;
    return items.filter((item) =>
      item.label.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [items, searchQuery]);

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        // Add small delay to allow item clicks to process first
        setTimeout(() => {
          setIsOpen(false);
          setSearchQuery('');
        }, 0);
      }
    };

    if (isOpen) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [isOpen]);

  const selectedItem = items.find((item) => item.value === value);

  const handleItemSelect = (itemValue: string) => {
    onValueChange?.(itemValue);
    setIsOpen(false);
    setSearchQuery('');
  };

  const clearSelection = (e: React.MouseEvent) => {
    e.stopPropagation();
    onValueChange?.('');
  };

  return (
    <div ref={containerRef} className={cn('relative w-full', className)}>
      {/* Trigger */}
      <div
        className={cn(
          'border-input bg-background ring-offset-background flex h-10 w-full items-center justify-between rounded-md border px-3 py-2 text-sm',
          disabled && 'cursor-not-allowed opacity-50',
          isOpen && 'ring-ring ring-2 ring-offset-2',
        )}
      >
        <span
          className={cn(
            'flex-1 cursor-pointer truncate pr-2 text-left',
            !selectedItem && 'text-muted-foreground',
          )}
          onClick={() => !disabled && setIsOpen(!isOpen)}
        >
          {selectedItem
            ? selectedDisplayLabel || selectedItem.label
            : placeholder}
        </span>
        <div className="flex items-center gap-1">
          {selectedItem && !disabled && (
            <div
              className="hover:bg-muted flex h-6 w-6 cursor-pointer items-center justify-center rounded-sm"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                clearSelection(e);
              }}
            >
              <X className="h-3 w-3" />
            </div>
          )}
          <ChevronDown
            className={cn(
              'h-4 w-4 cursor-pointer transition-transform duration-200',
              isOpen && 'rotate-180',
            )}
            onClick={() => !disabled && setIsOpen(!isOpen)}
          />
        </div>
      </div>

      {/* Dropdown */}
      {isOpen && (
        <div className="bg-popover absolute top-full right-0 left-0 z-50 mt-1 rounded-md border shadow-lg">
          {/* Search Input */}
          <div className="border-b p-2">
            <Input
              placeholder={searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-8"
              autoFocus
            />
          </div>

          {/* Items List */}
          <div className="max-h-60 overflow-auto p-1 pb-2">
            {filteredItems.length === 0 ? (
              <div className="text-muted-foreground px-2 py-3 text-center text-sm">
                {emptyText}
              </div>
            ) : (
              filteredItems.map((item, index) => (
                <div
                  key={item.value}
                  className={cn(
                    'hover:bg-accent hover:text-accent-foreground flex cursor-pointer items-center justify-between rounded-sm px-2 py-2 text-sm',
                    value === item.value && 'bg-accent text-accent-foreground',
                    index < filteredItems.length - 1 && 'mb-1',
                  )}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleItemSelect(item.value);
                  }}
                >
                  <span className="flex-1 truncate pr-2">{item.label}</span>
                  {value === item.value && (
                    <Check className="text-primary h-4 w-4 flex-shrink-0" />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
