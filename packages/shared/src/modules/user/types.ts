import { UserType } from '../../enums/user.enum';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  userType: UserType;
  isSuperAdmin: boolean;
  isActive: boolean;
  lastLoginAt?: string;
  roleId: string;
  role: {
    id: string;
    name: string;
    displayName?: string;
    description?: string;
    isActive: boolean;
    isSystem: boolean;
    permissions: string[];
  };
  permissions: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  userType: UserType;
  roleId: string;
}

export interface UpdateUserRequest {
  firstName?: string;
  lastName?: string;
  email?: string;
  userType?: UserType;
  roleId?: string;
  isActive?: boolean;
}

export interface UsersListResponse {
  statusCode: number;
  message: string;
  data: {
    items: User[];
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

export interface UsersQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  userType?: UserType;
  roleId?: string;
  role?: string;
  isActive?: boolean;
}

export interface UserResponse {
  statusCode: number;
  message: string;
  data: User;
  timestamp: string;
  path: string;
}

// Re-export UserType for convenience
export { UserType };
