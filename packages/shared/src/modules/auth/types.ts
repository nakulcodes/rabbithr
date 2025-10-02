import { UserType } from '../../enums/user.enum';

// AuthProfile is an alias for UserResponseDto for consistency
// This ensures frontend and backend use the same user structure
export interface AuthProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  userType: UserType;
  isSuperAdmin: boolean;
  isActive: boolean;
  lastLoginAt?: Date;
  departmentId?: string;
  roleId: string;
  role: {
    id: string;
    name: string;
    permissions: string[];
  };
  permissions: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthLoginRequest {
  email: string;
  password: string;
}

export interface AuthRegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface Permission {
  id: string;
  name: string;
  resource: string;
  action: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Login and refresh token response types
export interface AuthData {
  token: string;
  user: AuthProfile;
}

export interface AuthResponse {
  statusCode: number;
  message: string;
  data: AuthData;
  timestamp: string;
  path: string;
}

export interface UserPermissions {
  userId: string;
  roles: string[];
  permissions: string[];
}

export interface PermissionCheck {
  resource: string;
  action: string;
  permission?: string;
}

export interface RoleAssignmentRequest {
  roleIds: string[];
}

export interface PermissionCheckRequest {
  resource: string;
  action: string;
  permission?: string;
}

export interface MultiplePermissionCheckRequest {
  permissions: PermissionCheck[];
  requireAll?: boolean;
}

export interface RoleCheckRequest {
  role: string;
}

export interface MultipleRoleCheckRequest {
  roles: string[];
}

export interface AuthState {
  user: AuthProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface AuthContextType extends AuthState {
  login: (credentials: AuthLoginRequest) => Promise<void>;
  register: (userData: AuthRegisterRequest) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
  clearError: () => void;
}
