'use client';

import {
  Shield,
  Users,
  CheckCircle,
  XCircle,
  Crown,
  User as UserIcon,
} from 'lucide-react';
import { useAuth, useRbac } from '@/modules/auth/hooks';
import { useUsers } from '@/modules/users/hooks/use-users';
import { PageLoader } from '@/components/ui/loading-spinner';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { User } from '@/modules/users/hooks/use-users';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { getInitials } from '@/lib/utils';

export default function HomePage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { userPermissions, hasPermission, isAdmin } = useRbac();
  const { data: users, isLoading: isLoadingUsers } = useUsers({ limit: 5 });

  if (isLoading) {
    return <PageLoader text="Loading dashboard..." />;
  }

  if (!isAuthenticated) {
    return (
      <section className="container p-6">
        <div className="py-12 text-center">
          <Shield className="text-muted-foreground mx-auto mb-4 h-12 w-12" />
          <h2 className="mb-2 text-xl font-semibold">
            Authentication Required
          </h2>
          <p className="text-muted-foreground">
            Please sign in to access the dashboard.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="container p-6">
      <div className="space-y-8">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            {isAdmin ? (
              <Crown className="h-8 w-8 text-yellow-500" />
            ) : (
              <UserIcon className="h-8 w-8 text-blue-500" />
            )}
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                Welcome back, {user?.firstName}!
              </h1>
              <p className="text-muted-foreground text-lg">
                {isAdmin ? 'Administrator Dashboard' : 'User Dashboard'}
              </p>
            </div>
          </div>
        </div>

        {/* Overview Cards */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Profile Information
              </CardTitle>
              <UserIcon className="text-muted-foreground h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-primary/10">
                      {getInitials(`${user?.firstName} ${user?.lastName}`)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">
                      {user?.firstName} {user?.lastName}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {user?.email}
                    </p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground text-xs">Role</span>
                    <Badge
                      variant={isAdmin ? 'default' : 'secondary'}
                      className="text-xs"
                    >
                      {user?.role?.name || 'User'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground text-xs">
                      Department
                    </span>
                    <span className="text-xs font-medium capitalize">
                      {user?.userType || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Access Control
              </CardTitle>
              <Shield className="text-muted-foreground h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-muted/50 rounded-lg p-2 text-center">
                    <div className="text-primary text-lg font-bold">
                      {userPermissions?.permissions.length || 0}
                    </div>
                    <div className="text-muted-foreground text-xs">
                      Permissions
                    </div>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-2 text-center">
                    <div className="text-primary text-lg font-bold">
                      {userPermissions?.roles.length || 0}
                    </div>
                    <div className="text-muted-foreground text-xs">Roles</div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Read Users</span>
                    {hasPermission('users', 'read') ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-500" />
                    )}
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Write Users</span>
                    {hasPermission('users', 'update') ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-500" />
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                System Overview
              </CardTitle>
              <Users className="text-muted-foreground h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Users className="text-muted-foreground h-4 w-4" />
                      <span className="text-muted-foreground text-sm">
                        Total Users
                      </span>
                    </div>
                    <div className="text-right">
                      {isLoadingUsers ? (
                        <div className="border-primary h-4 w-4 animate-spin rounded-full border-2 border-t-transparent" />
                      ) : (
                        <span className="text-2xl font-bold">
                          {users?.pagination?.total || 0}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Users */}
        {hasPermission('users', 'read') && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Recent Users
              </CardTitle>
              <CardDescription>
                Latest registered users in the system
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingUsers ? (
                <div className="flex items-center justify-center py-8">
                  <div className="border-primary h-6 w-6 animate-spin rounded-full border-b-2"></div>
                </div>
              ) : !users || !users.data ? (
                <div className="flex items-center justify-center py-8">
                  <div className="border-primary h-6 w-6 animate-spin rounded-full border-b-2"></div>
                </div>
              ) : (
                <div className="space-y-4">
                  {users?.data &&
                    users.data.length > 0 &&
                    users.data.slice(0, 5).map((user: User) => (
                      <div
                        key={user.id}
                        className="bg-card/50 flex items-center gap-4 rounded-lg border p-3"
                      >
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-primary/10">
                            {getInitials(`${user.firstName} ${user.lastName}`)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium">
                              {user.firstName} {user.lastName}
                            </p>
                            <Badge
                              variant={user.isActive ? 'default' : 'secondary'}
                              className="text-xs"
                            >
                              {user.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                          </div>
                          <p className="text-muted-foreground text-xs">
                            {user.email}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-muted-foreground text-xs capitalize">
                            {user.userType}
                          </p>
                        </div>
                      </div>
                    ))}
                  {(!users?.data || users.data.length === 0) && (
                    <div className="text-muted-foreground py-8 text-center">
                      <Users className="mx-auto mb-2 h-8 w-8" />
                      <p>No users found</p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </section>
  );
}
