'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Shield, Plus, X } from 'lucide-react';
import { useCreateRole } from '@/modules/roles/hooks/use-roles';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  PERMISSION_CATEGORIES,
  type PermissionString,
} from '@/lib/permissions';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';

const roleSchema = z.object({
  name: z
    .string()
    .min(3, 'Name must be at least 3 characters')
    .max(50, 'Name must be less than 50 characters')
    .regex(
      /^[a-z0-9_-]+$/,
      'Name must contain only lowercase letters, numbers, hyphens and underscores',
    ),
  displayName: z
    .string()
    .min(3, 'Display name must be at least 3 characters')
    .max(100, 'Display name must be less than 100 characters'),
  description: z
    .string()
    .min(10, 'Description must be at least 10 characters')
    .max(500, 'Description must be less than 500 characters'),
  permissions: z
    .array(z.custom<PermissionString>())
    .min(1, 'At least one permission is required'),
});

type RoleFormData = z.infer<typeof roleSchema>;

interface CreateRoleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateRoleModal({ open, onOpenChange }: CreateRoleModalProps) {
  const [customPermission, setCustomPermission] = useState('');
  const createRoleMutation = useCreateRole();

  const form = useForm<RoleFormData>({
    resolver: zodResolver(roleSchema),
    defaultValues: {
      name: '',
      displayName: '',
      description: '',
      permissions: [],
    },
  });

  // Reset form when modal opens/closes
  useEffect(() => {
    if (!open) {
      form.reset();
      setCustomPermission('');
    }
  }, [open, form]);

  // Auto-generate name from display name
  const watchDisplayName = form.watch('displayName');
  useEffect(() => {
    if (watchDisplayName && !form.formState.dirtyFields.name) {
      const generatedName = watchDisplayName
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/--+/g, '-')
        .trim();
      form.setValue('name', generatedName);
    }
  }, [watchDisplayName, form]);

  const selectedPermissions = form.watch('permissions') || [];

  const togglePermission = (permission: PermissionString) => {
    const current = form.getValues('permissions') || [];
    if (current.includes(permission)) {
      form.setValue(
        'permissions',
        current.filter((p) => p !== permission),
      );
    } else {
      form.setValue('permissions', [...current, permission]);
    }
  };

  const addCustomPermission = () => {
    if (!customPermission.trim()) return;

    const permission = customPermission
      .trim()
      .toLowerCase() as PermissionString;
    if (selectedPermissions.includes(permission)) {
      toast.error('Permission already added');
      return;
    }

    form.setValue('permissions', [...selectedPermissions, permission]);
    setCustomPermission('');
  };

  const removePermission = (permission: PermissionString) => {
    form.setValue(
      'permissions',
      selectedPermissions.filter((p) => p !== permission),
    );
  };

  const onSubmit = async (data: RoleFormData) => {
    try {
      await createRoleMutation.mutateAsync(data);
      toast.success('Role created successfully');
      onOpenChange(false);
      form.reset();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to create role');
    }
  };

  const selectAllInCategory = (
    categoryPermissions: Array<{
      key: PermissionString;
      action: string;
      description: string;
    }>,
  ) => {
    const categoryKeys = categoryPermissions.map((p) => p.key);
    const allSelected = categoryKeys.every((key) =>
      selectedPermissions.includes(key),
    );

    if (allSelected) {
      // Remove all from this category
      form.setValue(
        'permissions',
        selectedPermissions.filter((p) => !categoryKeys.includes(p)),
      );
    } else {
      // Add all missing from this category
      const newPermissions = [...selectedPermissions];
      categoryKeys.forEach((key) => {
        if (!newPermissions.includes(key)) {
          newPermissions.push(key);
        }
      });
      form.setValue('permissions', newPermissions);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[800px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Create New Role
          </DialogTitle>
          <DialogDescription>
            Create a new role with specific permissions for your organization.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="displayName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Display Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Senior Doctor" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role Code</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. senior-doctor" {...field} />
                    </FormControl>
                    <FormDescription>
                      Unique identifier (auto-generated from display name)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Describe the role and its responsibilities..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Permissions */}
            <FormField
              control={form.control}
              name="permissions"
              render={() => (
                <FormItem>
                  <div className="flex items-center justify-between">
                    <FormLabel className="text-base font-semibold">
                      Permissions
                    </FormLabel>
                    <div className="text-muted-foreground text-sm">
                      {selectedPermissions.length} permission
                      {selectedPermissions.length !== 1 ? 's' : ''} selected
                    </div>
                  </div>

                  <div className="space-y-6">
                    {PERMISSION_CATEGORIES.map((category) => {
                      const categoryKeys = category.permissions.map(
                        (p) => p.key,
                      );
                      const allSelected = categoryKeys.every((key) =>
                        selectedPermissions.includes(key),
                      );

                      return (
                        <div key={category.module} className="space-y-3">
                          <div className="flex items-center justify-between">
                            <h4 className="text-sm font-semibold">
                              {category.module}
                            </h4>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                selectAllInCategory(category.permissions)
                              }
                            >
                              {allSelected ? 'Deselect All' : 'Select All'}
                            </Button>
                          </div>

                          <div className="space-y-2">
                            {category.permissions.map((permissionItem) => (
                              <div
                                key={permissionItem.key}
                                className="hover:bg-accent/50 flex items-center space-x-3 rounded-md border p-3 transition-colors"
                              >
                                <Checkbox
                                  id={permissionItem.key}
                                  checked={selectedPermissions.includes(
                                    permissionItem.key,
                                  )}
                                  onCheckedChange={() =>
                                    togglePermission(permissionItem.key)
                                  }
                                />
                                <label
                                  htmlFor={permissionItem.key}
                                  className="flex-1 cursor-pointer text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                >
                                  <span className="font-mono text-xs font-medium">
                                    {permissionItem.action}
                                  </span>
                                  <span className="text-muted-foreground ml-2">
                                    ({permissionItem.description})
                                  </span>
                                </label>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}

                    {/* Custom Permission Input */}
                    <div className="space-y-3 border-t pt-4">
                      <h4 className="text-sm font-medium">
                        Custom Permissions
                      </h4>
                      <div className="flex gap-2">
                        <Input
                          placeholder="e.g. custom:action"
                          value={customPermission}
                          onChange={(e) => setCustomPermission(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addCustomPermission();
                            }
                          }}
                        />
                        <Button
                          type="button"
                          onClick={addCustomPermission}
                          size="sm"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Selected Permissions */}
                    {selectedPermissions.length > 0 && (
                      <div className="space-y-3 border-t pt-4">
                        <h4 className="text-sm font-medium">
                          Selected Permissions
                        </h4>
                        <div className="flex max-h-32 flex-wrap gap-2 overflow-y-auto">
                          {selectedPermissions.map((permission) => (
                            <Badge
                              key={permission}
                              variant="secondary"
                              className="flex items-center gap-1"
                            >
                              {permission}
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="ml-1 h-auto p-0 hover:bg-transparent"
                                onClick={() => removePermission(permission)}
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createRoleMutation.isPending}>
                {createRoleMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Create Role
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
