'use client';

import { useState } from 'react';
import {
  Shield,
  Plus,
  MoreVertical,
  Edit,
  Trash2,
  Crown,
  Lock,
} from 'lucide-react';
import { useRbac } from '@/modules/auth/hooks/use-rbac';
import { useRoles, useDeleteRole, Role } from '@/modules/roles/hooks/use-roles';
import { CreateRoleModal } from '@/modules/roles/components/create-role-modal';
import { EditRoleModal } from '@/modules/roles/components/edit-role-modal';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingCard } from '@/components/ui/loading-spinner';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

export default function RolesPage() {
  const [search] = useState('');
  const [roleToDelete, setRoleToDelete] = useState<Role | null>(null);
  const [createRoleOpen, setCreateRoleOpen] = useState(false);
  const [roleToEdit, setRoleToEdit] = useState<Role | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState<{ [key: string]: boolean }>(
    {},
  );

  const { hasPermission } = useRbac();
  const {
    data: rolesData,
    isLoading,
    error,
  } = useRoles({ search: search || undefined });
  const deleteRoleMutation = useDeleteRole();

  const canCreateRoles = hasPermission('roles', 'create');
  const canUpdateRoles = hasPermission('roles', 'update');
  const canDeleteRoles = hasPermission('roles', 'delete');

  const setDropdownOpenForRole = (roleId: string, open: boolean) => {
    setDropdownOpen((prev) => ({ ...prev, [roleId]: open }));
  };

  const handleDropdownAction = (roleId: string, action: () => void) => {
    action();
    setDropdownOpenForRole(roleId, false);
  };

  const handleDeleteRole = async () => {
    if (!roleToDelete) return;

    try {
      await deleteRoleMutation.mutateAsync(roleToDelete.id);
      toast.success('Role deleted successfully');
      setRoleToDelete(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete role');
    }
  };

  if (!hasPermission('roles', 'read') && !hasPermission('roles', 'search')) {
    return (
      <section className="container p-6">
        <Card>
          <CardContent className="pt-6">
            <div className="py-12 text-center">
              <Shield className="text-muted-foreground mx-auto mb-4 h-12 w-12" />
              <h2 className="mb-2 text-xl font-semibold">Access Denied</h2>
              <p className="text-muted-foreground">
                You don&apos;t have permission to view roles and permissions.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>
    );
  }

  return (
    <section className="container space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Roles & Permissions
          </h1>
          <p className="text-muted-foreground">
            Manage system roles and their associated permissions
          </p>
        </div>
        {canCreateRoles && (
          <Button onClick={() => setCreateRoleOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create Role
          </Button>
        )}
      </div>

      {/* Filters */}
      {/* <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search roles..."
                value={search}
                onChange={(e) => _setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline" size="sm">
              <Filter className="mr-2 h-4 w-4" />
              Filter
            </Button>
          </div>
        </CardContent>
      </Card> */}

      {/* Loading State */}
      {isLoading && <LoadingCard text="Loading roles..." />}

      {/* Error State */}
      {error && (
        <Card>
          <CardContent className="pt-6">
            <div className="py-12 text-center">
              <Shield className="mx-auto mb-4 h-12 w-12 text-red-500" />
              <h2 className="mb-2 text-xl font-semibold text-red-600">
                Error Loading Roles
              </h2>
              <p className="text-muted-foreground">
                {error instanceof Error
                  ? error.message
                  : 'Failed to load roles'}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Roles Grid */}
      {!isLoading && !error && rolesData && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {rolesData.data.map((role: Role) => (
            <Card key={role.id} className="relative">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      {role.isSystem ? (
                        <Crown className="h-4 w-4 text-yellow-500" />
                      ) : (
                        <Shield className="h-4 w-4 text-blue-500" />
                      )}
                      {role.displayName || role.name}
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={role.isActive ? 'default' : 'secondary'}
                        className="text-xs"
                      >
                        {role.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                      {role.isSystem && (
                        <Badge variant="outline" className="text-xs">
                          <Lock className="mr-1 h-3 w-3" />
                          System
                        </Badge>
                      )}
                    </div>
                  </div>

                  {(canUpdateRoles || canDeleteRoles) && !role.isSystem && (
                    <DropdownMenu
                      open={dropdownOpen[role.id] || false}
                      onOpenChange={(open) =>
                        setDropdownOpenForRole(role.id, open)
                      }
                    >
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />

                        {canUpdateRoles && (
                          <DropdownMenuItem
                            onClick={() =>
                              handleDropdownAction(role.id, () =>
                                setRoleToEdit(role),
                              )
                            }
                          >
                            <Edit className="mr-2 h-4 w-4" />
                            Edit Role
                          </DropdownMenuItem>
                        )}

                        {canDeleteRoles && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-red-600"
                              onClick={() =>
                                handleDropdownAction(role.id, () =>
                                  setRoleToDelete(role),
                                )
                              }
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete Role
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {role.description && (
                  <p className="text-muted-foreground text-sm">
                    {role.description}
                  </p>
                )}

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Permissions</span>
                    <Badge variant="outline" className="text-xs">
                      {role.permissions.includes('*:*')
                        ? 'All'
                        : role.permissions.length}
                    </Badge>
                  </div>

                  <div className="space-y-2">
                    {role.permissions.includes('*:*') ? (
                      <div className="flex items-center gap-2 text-sm">
                        <Crown className="h-3 w-3 text-yellow-500" />
                        <span className="text-yellow-700 dark:text-yellow-400">
                          Full Access
                        </span>
                      </div>
                    ) : (
                      <div className="flex max-h-20 flex-wrap gap-1 overflow-y-auto">
                        {role.permissions
                          .slice(0, 6)
                          .map((permission, index) => (
                            <Badge
                              key={index}
                              variant="secondary"
                              className="text-xs"
                            >
                              {permission}
                            </Badge>
                          ))}
                        {role.permissions.length > 6 && (
                          <Badge variant="outline" className="text-xs">
                            +{role.permissions.length - 6} more
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="border-t pt-2">
                  <div className="text-muted-foreground flex items-center justify-between text-xs">
                    <span>
                      Created: {new Date(role.createdAt).toLocaleDateString()}
                    </span>
                    <span>Code: {role.name}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {rolesData.data.length === 0 && (
            <div className="text-muted-foreground col-span-full py-12 text-center">
              <Shield className="mx-auto mb-4 h-12 w-12" />
              <p>No roles found</p>
              {canCreateRoles && (
                <Button
                  className="mt-4"
                  onClick={() => setCreateRoleOpen(true)}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Create First Role
                </Button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!roleToDelete} onOpenChange={() => setRoleToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Role</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the role &quot;
              {roleToDelete?.displayName || roleToDelete?.name}&quot;? This
              action cannot be undone and will affect all users assigned to this
              role.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRoleToDelete(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteRole}>
              Delete Role
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Role Modal */}
      <CreateRoleModal open={createRoleOpen} onOpenChange={setCreateRoleOpen} />

      {/* Edit Role Modal */}
      <EditRoleModal
        role={roleToEdit}
        open={!!roleToEdit}
        onOpenChange={(open) => {
          if (!open) {
            setRoleToEdit(null);
          }
        }}
      />
    </section>
  );
}
