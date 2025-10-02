/**
 * RBAC Type Definitions
 */

import type { PermissionString } from './permissions';

// User with permissions
export interface UserWithPermissions {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  userType: string;
  isSuperAdmin: boolean;
  isActive: boolean;
  permissions: PermissionString[];
  role?: {
    id: string;
    name: string;
    permissions: PermissionString[];
  };
}

// Permission requirement types
export type PermissionRequirement = 'ALL' | 'ANY';

// Permission check interface
export interface PermissionCheckProps {
  permissions: PermissionString[];
  validateAll?: boolean; // default false (ANY), true means ALL
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

// Permission metadata for decorators
export interface PermissionMetadata {
  permissions: PermissionString[];
  requirement: PermissionRequirement;
}
