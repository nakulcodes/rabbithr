/**
 * Simple Permission Decorator - Single decorator approach
 */

import { SetMetadata } from '@nestjs/common';
import type { PermissionString, PermissionMetadata } from '@template/shared';

/**
 * Metadata keys
 */
export const PERMISSIONS_KEY = 'required_permissions';

/**
 * Single permission decorator - like frontend PermissionWrapper
 */
export const RequirePermissions = (
  permissions: PermissionString | PermissionString[],
  validateAll: boolean = false,
) => {
  const permissionArray = Array.isArray(permissions) ? permissions : [permissions];
  const metadata: PermissionMetadata = {
    permissions: permissionArray,
    requirement: validateAll ? 'ALL' : 'ANY',
  };
  return SetMetadata(PERMISSIONS_KEY, metadata);
};
