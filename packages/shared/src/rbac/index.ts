/**
 * RBAC Module - Single source of truth for permissions
 */

// Export all permissions and utilities
export * from './permissions';
export * from './types';

// Re-export commonly used items
export {
  PERMISSIONS,
  getAllPermissions,
  getPermissionsByResource,
  isValidPermission,
  parsePermission,
  buildPermission,
  PERMISSION_CATEGORIES,
} from './permissions';

export type { PermissionAction, PermissionResource, PermissionString } from './permissions';

export type {
  UserWithPermissions,
  PermissionRequirement,
  PermissionCheckProps,
  PermissionMetadata,
} from './types';
