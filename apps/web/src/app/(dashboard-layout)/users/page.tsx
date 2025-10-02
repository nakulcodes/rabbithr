'use client';

import { useState } from 'react';
import {
  Users,
  Plus,
  Search,
  Filter,
  MoreVertical,
  Edit,
  Trash2,
  UserCheck,
  UserX,
  Shield,
  Crown,
  X,
} from 'lucide-react';
import {
  useUsers,
  useDeleteUser,
  useActivateUser,
  useDeactivateUser,
  type UserType,
} from '@/modules/users/hooks/use-users';
import { LoadingCard } from '@/components/ui/loading-spinner';
import { useRbac } from '@/modules/auth/hooks/use-rbac';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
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
import { getInitials } from '@/lib/utils';
import type { User } from '@/modules/users/hooks/use-users';
import { useRoles, type Role } from '@/modules/roles/hooks/use-roles';
import { CreateUserModal } from '@/modules/users/components/create-user-modal';
import { EditUserModal } from '@/modules/users/components/edit-user-modal';
import { FilterUsersModal } from '@/modules/users/components/filter-users-modal';
import { useAuth } from '@/modules/auth/hooks/use-auth';

export default function UsersPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [userToToggle, setUserToToggle] = useState<User | null>(null);
  const [createUserOpen, setCreateUserOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<User | null>(null);
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState<{ [key: string]: boolean }>(
    {},
  );
  const [filters, setFilters] = useState<{
    role?: string;
    userType?: string;
    isActive?: boolean;
  }>({});

  const { hasPermission } = useRbac();
  const { user: currentUser } = useAuth();
  const {
    data: users,
    isLoading,
    error,
  } = useUsers({
    search,
    page,
    limit: 20,
    role: filters.role,
    userType: filters.userType as UserType,
    isActive: filters.isActive,
  });
  const { data: rolesData } = useRoles();

  const deleteUserMutation = useDeleteUser();
  const activateUserMutation = useActivateUser();
  const deactivateUserMutation = useDeactivateUser();

  const canCreateUsers = hasPermission('users', 'create');
  const canUpdateUsers = hasPermission('users', 'update');
  const canDeleteUsers = hasPermission('users', 'delete');

  const handleApplyFilters = (newFilters: typeof filters) => {
    setFilters(newFilters);
    setPage(1); // Reset to first page when filters change
  };

  const removeFilter = (key: keyof typeof filters) => {
    const updatedFilters = { ...filters };
    delete updatedFilters[key];
    setFilters(updatedFilters);
    setPage(1);
  };

  const clearAllFilters = () => {
    setFilters({});
    setPage(1);
  };

  const getFilterLabel = (key: string, value: any): string => {
    switch (key) {
      case 'role': {
        const role = rolesData?.data?.find((r: Role) => r.name === value);
        return `Role: ${role?.displayName || value}`;
      }
      case 'userType':
        return `Type: ${value.charAt(0).toUpperCase() + value.slice(1)}`;
      case 'isActive':
        return `Status: ${value ? 'Active' : 'Inactive'}`;
      default:
        return `${key}: ${value}`;
    }
  };

  const hasActiveFilters = Object.keys(filters).length > 0;

  const handleDeleteUser = async () => {
    if (!userToDelete) return;

    try {
      await deleteUserMutation.mutateAsync(userToDelete.id);
      toast.success('User deleted successfully');
      setUserToDelete(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete user');
    }
  };

  const setDropdownOpenForUser = (userId: string, open: boolean) => {
    setDropdownOpen((prev) => ({ ...prev, [userId]: open }));
  };

  const handleDropdownAction = (userId: string, action: () => void) => {
    action();
    setDropdownOpenForUser(userId, false);
  };

  const handleToggleUserStatus = async () => {
    if (!userToToggle) return;

    try {
      if (userToToggle.isActive) {
        await deactivateUserMutation.mutateAsync(userToToggle.id);
        toast.success('User deactivated successfully');
      } else {
        await activateUserMutation.mutateAsync(userToToggle.id);
        toast.success('User activated successfully');
      }
      setUserToToggle(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to update user status');
    }
  };

  if (!hasPermission('users', 'read') && !hasPermission('users', 'search')) {
    return (
      <section className="container p-6">
        <Card>
          <CardContent className="pt-6">
            <div className="py-12 text-center">
              <Shield className="text-muted-foreground mx-auto mb-4 h-12 w-12" />
              <h2 className="mb-2 text-xl font-semibold">Access Denied</h2>
              <p className="text-muted-foreground">
                You don&apos;t have permission to view users.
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
          <h1 className="text-3xl font-bold tracking-tight">Users</h1>
          <p className="text-muted-foreground">
            Manage user accounts and permissions
          </p>
        </div>
        {canCreateUsers && (
          <Button onClick={() => setCreateUserOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add User
          </Button>
        )}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              <div className="relative max-w-sm flex-1">
                <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                <Input
                  placeholder="Search users..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setFilterModalOpen(true)}
              >
                <Filter className="mr-2 h-4 w-4" />
                {hasActiveFilters ? 'Edit Filters' : 'Filter'}
              </Button>
            </div>

            {/* Active Filters Tags */}
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-muted-foreground text-sm">
                  Active filters:
                </span>
                {Object.entries(filters).map(([key, value]) => (
                  <Badge
                    key={key}
                    variant="secondary"
                    className="hover:bg-secondary/80 cursor-pointer"
                  >
                    <span className="mr-1">{getFilterLabel(key, value)}</span>
                    <X
                      className="hover:text-destructive h-3 w-3 cursor-pointer"
                      onClick={() => removeFilter(key as keyof typeof filters)}
                    />
                  </Badge>
                ))}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearAllFilters}
                  className="h-7 text-xs"
                >
                  Clear all
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Users List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Users ({users?.pagination?.total || 0})
          </CardTitle>
          <CardDescription>All registered users in the system</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <LoadingCard text="Loading users..." />
          ) : error ? (
            <div className="text-muted-foreground py-12 text-center">
              <p>Error loading users</p>
            </div>
          ) : !users || !users.data ? (
            <LoadingCard text="Loading users..." />
          ) : (
            <div className="space-y-4">
              {users?.data &&
                users.data.length > 0 &&
                users.data.map((user: User) => (
                  <div
                    key={user.id}
                    className="bg-card/50 hover:bg-card/80 flex items-center gap-4 rounded-lg border p-4 transition-colors"
                  >
                    <Avatar className="h-12 w-12">
                      <AvatarFallback className="bg-primary/10">
                        {getInitials(`${user.firstName} ${user.lastName}`)}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium">
                          {user.firstName} {user.lastName}
                        </p>
                        <Badge
                          variant={user.isActive ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          {user.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                        <Badge variant="outline" className="text-xs capitalize">
                          {user.userType}
                        </Badge>
                        {user.isSuperAdmin && (
                          <Badge variant="destructive" className="text-xs">
                            <Crown className="mr-1 h-3 w-3" />
                            Super Admin
                          </Badge>
                        )}
                      </div>
                      <p className="text-muted-foreground text-sm">
                        {user.email}
                      </p>
                      <div className="mt-1 flex items-center gap-4">
                        <span className="text-muted-foreground text-xs">
                          Role:{' '}
                          {user.role?.displayName ||
                            user.role?.name ||
                            'No Role'}
                        </span>
                        {user.lastLoginAt && (
                          <span className="text-muted-foreground text-xs">
                            Last login:{' '}
                            {new Date(user.lastLoginAt).toLocaleDateString()}
                          </span>
                        )}
                        <span className="text-muted-foreground text-xs">
                          {user.role.permissions.length} permissions
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-muted-foreground text-sm">
                        Created {new Date(user.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    {(canUpdateUsers || canDeleteUsers) &&
                      currentUser?.id !== user.id &&
                      !user.isSuperAdmin && (
                        <DropdownMenu
                          open={dropdownOpen[user.id] || false}
                          onOpenChange={(open) =>
                            setDropdownOpenForUser(user.id, open)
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

                            {canUpdateUsers && (
                              <>
                                <DropdownMenuItem
                                  onClick={() =>
                                    handleDropdownAction(user.id, () =>
                                      setUserToEdit(user),
                                    )
                                  }
                                >
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit User
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() =>
                                    handleDropdownAction(user.id, () =>
                                      setUserToToggle(user),
                                    )
                                  }
                                >
                                  {user.isActive ? (
                                    <>
                                      <UserX className="mr-2 h-4 w-4" />
                                      Deactivate
                                    </>
                                  ) : (
                                    <>
                                      <UserCheck className="mr-2 h-4 w-4" />
                                      Activate
                                    </>
                                  )}
                                </DropdownMenuItem>
                              </>
                            )}

                            {canDeleteUsers && (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className="text-red-600"
                                  onClick={() =>
                                    handleDropdownAction(user.id, () =>
                                      setUserToDelete(user),
                                    )
                                  }
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete User
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                  </div>
                ))}

              {(!users?.data || users.data.length === 0) && (
                <div className="text-muted-foreground py-12 text-center">
                  <Users className="mx-auto mb-4 h-12 w-12" />
                  <p>No users found</p>
                  {canCreateUsers && (
                    <Button
                      className="mt-4"
                      onClick={() => setCreateUserOpen(true)}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add First User
                    </Button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Pagination */}
          {users && users.pagination?.total && users.pagination.total > 20 && (
            <div className="flex items-center justify-between pt-4">
              <p className="text-muted-foreground text-sm">
                Showing {Math.min((page - 1) * 20 + 1, users.pagination.total)}{' '}
                to {Math.min(page * 20, users.pagination.total)} of{' '}
                {users.pagination.total} users
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page + 1)}
                  disabled={page * 20 >= users.pagination.total}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!userToDelete} onOpenChange={() => setUserToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete User</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {userToDelete?.firstName}{' '}
              {userToDelete?.lastName}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUserToDelete(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteUser}
              disabled={deleteUserMutation.isPending}
            >
              {deleteUserMutation.isPending ? 'Deleting...' : 'Delete User'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Toggle Status Confirmation Dialog */}
      <Dialog open={!!userToToggle} onOpenChange={() => setUserToToggle(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {userToToggle?.isActive ? 'Deactivate' : 'Activate'} User
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to{' '}
              {userToToggle?.isActive ? 'deactivate' : 'activate'}{' '}
              {userToToggle?.firstName} {userToToggle?.lastName}?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUserToToggle(null)}>
              Cancel
            </Button>
            <Button
              onClick={handleToggleUserStatus}
              disabled={
                activateUserMutation.isPending ||
                deactivateUserMutation.isPending
              }
            >
              {activateUserMutation.isPending ||
              deactivateUserMutation.isPending
                ? 'Updating...'
                : userToToggle?.isActive
                  ? 'Deactivate'
                  : 'Activate'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create User Modal */}
      <CreateUserModal
        open={createUserOpen}
        onOpenChange={setCreateUserOpen}
        roles={rolesData?.data || []}
      />

      {/* Edit User Modal */}
      <EditUserModal
        user={userToEdit}
        open={!!userToEdit}
        onOpenChange={(open) => {
          if (!open) {
            setUserToEdit(null);
          }
        }}
        roles={rolesData?.data || []}
      />

      {/* Filter Users Modal */}
      <FilterUsersModal
        open={filterModalOpen}
        onOpenChange={setFilterModalOpen}
        roles={rolesData?.data || []}
        currentFilters={filters}
        onApplyFilters={handleApplyFilters}
      />
    </section>
  );
}
