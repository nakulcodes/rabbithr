/**
 * Backend RBAC - Uses shared permissions as single source of truth
 */

export {
  PERMISSIONS,
  getAllPermissions,
  getPermissionsByResource,
  isValidPermission,
  parsePermission,
  buildPermission,
  PERMISSION_CATEGORIES,
} from '@template/shared';

export type {
  Permission,
  PermissionAction,
  PermissionResource,
  PermissionRequirement,
  PermissionMetadata,
} from '@template/shared';
