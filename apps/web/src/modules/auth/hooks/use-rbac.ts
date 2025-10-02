'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { useAuth } from './use-auth';
import type {
  UserPermissions,
  PermissionCheck,
  MultiplePermissionCheckRequest,
  MultipleRoleCheckRequest,
} from '@template/shared/client';

const RBAC_QUERY_KEYS = {
  userPermissions: (userId: string) => ['rbac', 'permissions', userId],
  permissionCheck: (userId: string, check: PermissionCheck) => [
    'rbac',
    'permission-check',
    userId,
    check,
  ],
  roleCheck: (userId: string, role: string) => [
    'rbac',
    'role-check',
    userId,
    role,
  ],
};

export function useRbac() {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  // Get current user's permissions and roles from the auth store
  // The user object already contains permissions from the backend
  const userPermissions: UserPermissions | undefined = user
    ? {
        userId: user.id || '',
        permissions: user.permissions || user.role?.permissions || [],
        roles: user.role ? [user.role.name] : [],
      }
    : undefined;

  const isLoadingPermissions = false; // Permissions are loaded with user data
  const permissionsError = null;

  // Check single permission
  const usePermissionCheck = (check: PermissionCheck) => {
    return useQuery({
      queryKey: RBAC_QUERY_KEYS.permissionCheck(user?.id || '', check),
      queryFn: async () => {
        const response = await apiClient.post<{ hasPermission: boolean }>(
          '/rbac/users/permissions/check',
          check,
        );
        return response.data.data.hasPermission;
      },
      enabled: isAuthenticated && !!user?.id,
      staleTime: 1000 * 60 * 5,
    });
  };

  // Check multiple permissions
  const checkMultiplePermissions = useMutation({
    mutationFn: async (request: MultiplePermissionCheckRequest) => {
      const response = await apiClient.post<{ hasPermissions: boolean }>(
        '/rbac/users/permissions/check-multiple',
        request,
      );
      return response.data.data.hasPermissions;
    },
  });

  // Check single role
  const useRoleCheck = (role: string) => {
    return useQuery({
      queryKey: RBAC_QUERY_KEYS.roleCheck(user?.id || '', role),
      queryFn: async () => {
        const response = await apiClient.post<{ hasRole: boolean }>(
          '/rbac/users/roles/check',
          { role },
        );
        return response.data.data.hasRole;
      },
      enabled: isAuthenticated && !!user?.id && !!role,
      staleTime: 1000 * 60 * 5,
    });
  };

  // Check multiple roles
  const checkMultipleRoles = useMutation({
    mutationFn: async (request: MultipleRoleCheckRequest) => {
      const response = await apiClient.post<{ hasRoles: boolean }>(
        '/rbac/users/roles/check-multiple',
        request,
      );
      return response.data.data.hasRoles;
    },
  });

  // Assign role to user (admin only)
  const assignRole = useMutation({
    mutationFn: async ({
      userId,
      roleId,
    }: {
      userId: string;
      roleId: string;
    }) => {
      const response = await apiClient.post(
        `/rbac/users/${userId}/roles/${roleId}`,
        {},
      );
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rbac'] });
    },
  });

  // Remove role from user (admin only)
  const removeRole = useMutation({
    mutationFn: async ({
      userId,
      roleId,
    }: {
      userId: string;
      roleId: string;
    }) => {
      const response = await apiClient.delete(
        `/rbac/users/${userId}/roles/${roleId}`,
      );
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rbac'] });
    },
  });

  // Assign multiple roles to user (admin only)
  const assignMultipleRoles = useMutation({
    mutationFn: async ({
      userId,
      roleIds,
    }: {
      userId: string;
      roleIds: string[];
    }) => {
      const response = await apiClient.post(
        `/rbac/users/${userId}/roles/bulk`,
        { roleIds },
      );
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rbac'] });
    },
  });

  // Utility functions for common permission checks
  const hasPermission = (resource: string, action: string): boolean => {
    if (!userPermissions) return false;
    // Super admin has all permissions
    if (user?.isSuperAdmin) return true;
    const permissionName = `${resource}:${action}`;
    return userPermissions.permissions.includes(permissionName);
  };

  const hasRole = (roleName: string): boolean => {
    if (!userPermissions) return false;
    return userPermissions.roles.includes(roleName);
  };

  const hasAnyRole = (roleNames: string[]): boolean => {
    if (!userPermissions) return false;
    return roleNames.some((role) => userPermissions.roles.includes(role));
  };

  const hasAnyPermission = (checks: PermissionCheck[]): boolean => {
    if (!userPermissions) return false;
    // Super admin has all permissions
    if (user?.isSuperAdmin) return true;
    return checks.some((check) => {
      const permissionName =
        check.permission || `${check.resource}:${check.action}`;
      return userPermissions.permissions.includes(permissionName);
    });
  };

  const hasAllPermissions = (checks: PermissionCheck[]): boolean => {
    if (!userPermissions) return false;
    // Super admin has all permissions
    if (user?.isSuperAdmin) return true;
    return checks.every((check) => {
      const permissionName =
        check.permission || `${check.resource}:${check.action}`;
      return userPermissions.permissions.includes(permissionName);
    });
  };

  // Admin check
  const isAdmin = hasRole('admin');

  // Common permission shortcuts
  const canReadUsers = hasPermission('users', 'read');
  const canSearchUsers = hasPermission('users', 'search');
  const canReadOrSearchUsers = canReadUsers || canSearchUsers;
  const canWriteUsers = hasPermission('users', 'write');
  const canManageUsers = hasPermission('users', 'manage');

  const canReadPatients = hasPermission('patients', 'read');
  const canSearchPatients = hasPermission('patients', 'search');
  const canReadOrSearchPatients = canReadPatients || canSearchPatients;

  const canReadServices = hasPermission('services', 'read');
  const canSearchServices = hasPermission('services', 'search');
  const canReadOrSearchServices = canReadServices || canSearchServices;

  const canReadRoles = hasPermission('roles', 'read');
  const canSearchRoles = hasPermission('roles', 'search');
  const canReadOrSearchRoles = canReadRoles || canSearchRoles;

  const canReadVisits = hasPermission('visits', 'read');
  const canSearchVisits = hasPermission('visits', 'search');
  const canReadOrSearchVisits = canReadVisits || canSearchVisits;

  const canReadQueue = hasPermission('queue', 'read');
  const canSearchQueue = hasPermission('queue', 'search');
  const canReadOrSearchQueue = canReadQueue || canSearchQueue;

  return {
    // Data
    userPermissions,
    isLoadingPermissions,
    permissionsError,

    // Mutations
    checkMultiplePermissions,
    checkMultipleRoles,
    assignRole,
    removeRole,
    assignMultipleRoles,

    // Utility functions
    hasPermission,
    hasRole,
    hasAnyRole,
    hasAnyPermission,
    hasAllPermissions,

    // Hooks for reactive permission/role checking
    usePermissionCheck,
    useRoleCheck,

    // Common checks
    isAdmin,
    canReadUsers,
    canSearchUsers,
    canReadOrSearchUsers,
    canWriteUsers,
    canManageUsers,
    canReadPatients,
    canSearchPatients,
    canReadOrSearchPatients,
    canReadServices,
    canSearchServices,
    canReadOrSearchServices,
    canReadRoles,
    canSearchRoles,
    canReadOrSearchRoles,
    canReadVisits,
    canSearchVisits,
    canReadOrSearchVisits,
    canReadQueue,
    canSearchQueue,
    canReadOrSearchQueue,

    // Loading states
    isAssigningRole: assignRole.isPending,
    isRemovingRole: removeRole.isPending,
    isAssigningMultipleRoles: assignMultipleRoles.isPending,
  };
}
