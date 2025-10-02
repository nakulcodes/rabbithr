'use client';

import { useState, useEffect } from 'react';
import { Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { UserType } from '@template/shared/client';

interface FilterUsersModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roles: Array<{ id: string; name: string; displayName?: string }>;
  currentFilters: {
    role?: string;
    userType?: string;
    isActive?: boolean;
  };
  onApplyFilters: (filters: {
    role?: string;
    userType?: string;
    isActive?: boolean;
  }) => void;
}

export function FilterUsersModal({
  open,
  onOpenChange,
  roles,
  currentFilters,
  onApplyFilters,
}: FilterUsersModalProps) {
  const [role, setRole] = useState<string>(currentFilters.role || '');
  const [userType, setUserType] = useState<string>(
    currentFilters.userType || '',
  );
  const [isActive, setIsActive] = useState<string>(
    currentFilters.isActive !== undefined
      ? currentFilters.isActive.toString()
      : '',
  );

  useEffect(() => {
    if (open) {
      setRole(currentFilters.role || '');
      setUserType(currentFilters.userType || '');
      setIsActive(
        currentFilters.isActive !== undefined
          ? currentFilters.isActive.toString()
          : '',
      );
    } else {
      // Reset form when modal closes
      setRole('');
      setUserType('');
      setIsActive('');
    }
  }, [currentFilters, open]);

  const handleApply = () => {
    const filters: any = {};

    if (role && role !== 'all') {
      filters.role = role;
    }

    if (userType && userType !== 'all') {
      filters.userType = userType;
    }

    if (isActive && isActive !== 'all') {
      filters.isActive = isActive === 'true';
    }

    onApplyFilters(filters);
    onOpenChange(false);
  };

  const handleClear = () => {
    setRole('');
    setUserType('');
    setIsActive('');
    onApplyFilters({});
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            Filter Users
          </DialogTitle>
          <DialogDescription>
            Apply filters to narrow down the user list
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="role">Role</Label>
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger id="role">
                <SelectValue placeholder="Select a role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                {roles.map((r) => (
                  <SelectItem key={r.id} value={r.name}>
                    {r.displayName || r.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="userType">User Type</Label>
            <Select value={userType} onValueChange={setUserType}>
              <SelectTrigger id="userType">
                <SelectValue placeholder="Select user type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {Object.keys(UserType).map((key) => (
                  <SelectItem
                    key={key}
                    value={UserType[key as keyof typeof UserType]}
                  >
                    {key}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select value={isActive} onValueChange={setIsActive}>
              <SelectTrigger id="status">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Users</SelectItem>
                <SelectItem value="true">Active Only</SelectItem>
                <SelectItem value="false">Inactive Only</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter className="flex items-center justify-between">
          <Button variant="ghost" onClick={handleClear}>
            Clear Filters
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleApply}>Apply Filters</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
