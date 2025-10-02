'use client';

// Removed unused imports
import { User as UserType, useUsers } from '@/modules/users/hooks/use-users';
import {
  InlineSearchableSelect,
  InlineSearchableSelectItem,
} from '@/components/ui/inline-searchable-select';

interface UserSearchProps {
  onSelect: (user: UserType | null) => void;
  selectedUser?: UserType;
  placeholder?: string;
  className?: string;
  width?: string;
  filterByUserType?: string; // Filter users by specific userType
}

export function UserSearch({
  onSelect,
  selectedUser,
  placeholder = 'Search users...',
  className,
  width: _width = 'w-full',
  filterByUserType,
}: UserSearchProps) {
  // Load all active users for search
  const { data: usersResponse, isLoading } = useUsers({
    isActive: true,
    limit: 100, // Load more users for better search experience
    userType: filterByUserType as any, // Cast to UserType enum from shared
  });

  const allUsers = usersResponse?.data || [];

  // Create inline searchable select items from users
  const items: InlineSearchableSelectItem[] = allUsers.map((user) => {
    const displayLabel = `${user.firstName} ${user.lastName} (${user.userType})${user.email ? ` • ${user.email}` : ''}`;

    return {
      value: user.id,
      label: displayLabel,
    };
  });

  const handleValueChange = (value: string) => {
    if (value) {
      const selectedUser = allUsers.find((u) => u.id === value);
      if (selectedUser) {
        onSelect(selectedUser);
      }
    } else {
      // Clear selection
      onSelect(null);
    }
  };

  // Find the current selected value
  const selectedValue = selectedUser?.id || '';

  // Create display label for selected item
  const selectedDisplayLabel = selectedUser
    ? `${selectedUser.firstName} ${selectedUser.lastName} (${selectedUser.userType})${selectedUser.email ? ` • ${selectedUser.email}` : ''}`
    : '';

  return (
    <InlineSearchableSelect
      items={items}
      value={selectedValue}
      onValueChange={handleValueChange}
      placeholder={isLoading ? 'Loading users...' : placeholder}
      searchPlaceholder="Type to search by name, email, or user type..."
      emptyText={isLoading ? 'Loading...' : 'No users found.'}
      className={className}
      disabled={isLoading}
      selectedDisplayLabel={selectedDisplayLabel}
    />
  );
}
