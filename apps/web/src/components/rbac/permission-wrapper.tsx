'use client';

import React from 'react';
import { useAuthStore } from '@/stores/auth-store';
import type { PermissionString } from '@/lib/permissions';

interface PermissionWrapperProps {
  permissions: PermissionString | PermissionString[];
  validateAll?: boolean;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const PermissionWrapper: React.FC<PermissionWrapperProps> = ({
  permissions,
  validateAll = false,
  children,
  fallback = null,
}) => {
  const { user } = useAuthStore();

  if (!user) {
    return <>{fallback}</>;
  }

  // Super admin has access to everything
  if (user.isSuperAdmin) {
    return <>{children}</>;
  }

  const requiredPermissions = Array.isArray(permissions)
    ? permissions
    : [permissions];
  const userPermissions = user.permissions || [];

  const hasAccess = validateAll
    ? requiredPermissions.every((permission) =>
        userPermissions.includes(permission),
      )
    : requiredPermissions.some((permission) =>
        userPermissions.includes(permission),
      );

  return hasAccess ? <>{children}</> : <>{fallback}</>;
};
