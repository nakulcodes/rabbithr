'use client';

// Removed unused imports
import { Service, useServices } from '@/modules/services/hooks/use-services';
import {
  InlineSearchableSelect,
  InlineSearchableSelectItem,
} from '@/components/ui/inline-searchable-select';

interface ServiceSearchProps {
  onSelect: (service: Service | null) => void;
  selectedService?: Service;
  placeholder?: string;
  className?: string;
  width?: string;
}

export function ServiceSearch({
  onSelect,
  selectedService,
  placeholder = 'Search services...',
  className,
  width: _width = 'w-full',
}: ServiceSearchProps) {
  // Load all active services for search
  const { data: servicesResponse, isLoading } = useServices({
    isActive: true,
    limit: 100, // Load more services for better search experience
  });

  const allServices = servicesResponse?.data || [];

  // Create inline searchable select items from services
  const items: InlineSearchableSelectItem[] = allServices.map((service) => {
    const displayLabel = `${service.name} (${service.code}) - ₹${(service.price / 100).toFixed(2)}`;

    return {
      value: service.id,
      label: displayLabel,
    };
  });

  const handleValueChange = (value: string) => {
    if (value) {
      const selectedService = allServices.find((s) => s.id === value);
      if (selectedService) {
        onSelect(selectedService);
      }
    } else {
      // Clear selection
      onSelect(null);
    }
  };

  // Find the current selected value
  const selectedValue = selectedService?.id || '';

  // Create display label for selected item
  const selectedDisplayLabel = selectedService
    ? `${selectedService.name} (${selectedService.code}) - ₹${(selectedService.price / 100).toFixed(2)}${selectedService.duration ? ` • ${selectedService.duration} min` : ''}`
    : '';

  return (
    <InlineSearchableSelect
      items={items}
      value={selectedValue}
      onValueChange={handleValueChange}
      placeholder={isLoading ? 'Loading services...' : placeholder}
      searchPlaceholder="Type to search by name, code, or category..."
      emptyText={isLoading ? 'Loading...' : 'No services found.'}
      className={className}
      disabled={isLoading}
      selectedDisplayLabel={selectedDisplayLabel}
    />
  );
}
