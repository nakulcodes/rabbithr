export interface Role {
  id: string;
  name: string;
  displayName?: string;
  description?: string;
  isActive: boolean;
  isSystem: boolean;
  permissions: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateRoleRequest {
  name: string;
  displayName?: string;
  description?: string;
  permissions: string[];
  isActive?: boolean;
}

export interface UpdateRoleRequest {
  name?: string;
  displayName?: string;
  description?: string;
  permissions?: string[];
  isActive?: boolean;
}

export interface RolesListResponse {
  statusCode: number;
  message: string;
  data: {
    items: Role[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
  timestamp: string;
  path: string;
}

export interface RolesQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
}

export interface RoleResponse {
  statusCode: number;
  message: string;
  data: Role;
  timestamp: string;
  path: string;
}

export interface PermissionsResponse {
  statusCode: number;
  message: string;
  data: {
    permissions: string[];
  };
  timestamp: string;
  path: string;
}
