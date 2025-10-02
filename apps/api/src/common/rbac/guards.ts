/**
 * Typed RBAC Guard
 */

import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { PermissionString, PermissionMetadata, UserWithPermissions } from '@template/shared';
import { PERMISSIONS_KEY } from './decorators';

@Injectable()
export class RbacGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const permissionsMetadata = this.reflector.getAllAndOverride<PermissionMetadata>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    // If no permissions are required, allow access
    if (!permissionsMetadata) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user: UserWithPermissions = request.user;

    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    // Super admins bypass all checks
    if (user.isSuperAdmin) {
      return true;
    }

    // Check permission requirements
    const hasRequiredPermissions = this.checkPermissions(user, permissionsMetadata);
    if (!hasRequiredPermissions) {
      const permissionList = permissionsMetadata.permissions.join(', ');
      const requirementText = permissionsMetadata.requirement === 'ALL' ? 'all' : 'any';
      throw new ForbiddenException(
        `Access denied. Requires ${requirementText} of the following permissions: ${permissionList}`,
      );
    }

    return true;
  }

  private checkPermissions(
    user: UserWithPermissions,
    permissionsMetadata: PermissionMetadata,
  ): boolean {
    const { permissions: requiredPermissions, requirement } = permissionsMetadata;
    const userPermissions = user.permissions || [];

    if (requirement === 'ALL') {
      // User must have ALL required permissions
      return requiredPermissions.every((permission: PermissionString) =>
        userPermissions.includes(permission),
      );
    } else {
      // User must have ANY of the required permissions
      return requiredPermissions.some((permission: PermissionString) =>
        userPermissions.includes(permission),
      );
    }
  }
}
