/**
 * User types for the Eye Hospital ERM System
 */

export interface RoleInfo {
  id: string;
  name: string;
  permissions?: string[];
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  userType: string;
  isSuperAdmin: boolean;
  departmentId?: string;
  roleId: string;
  role?: RoleInfo;
  roles?: (string | RoleInfo)[];
  permissions?: string[];
  isActive: boolean;
}

export interface SessionUser extends AuthenticatedUser {
  sessionToken?: string;
}
