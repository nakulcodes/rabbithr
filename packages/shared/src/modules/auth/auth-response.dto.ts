import { ApiProperty } from '@nestjs/swagger';
import { UserType } from '../../enums/user.enum';

export class UserResponseDto {
  @ApiProperty({
    example: 'c4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i7j',
    description: 'User unique identifier',
  })
  id!: string;

  @ApiProperty({
    example: 'john.doe@example.com',
    description: 'User email address',
  })
  email!: string;

  @ApiProperty({
    example: 'John',
    description: 'User first name',
  })
  firstName!: string;

  @ApiProperty({
    example: 'Doe',
    description: 'User last name',
  })
  lastName!: string;

  @ApiProperty({
    enum: UserType,
    example: UserType.DOCTOR,
    description: 'User type/role in the system',
  })
  userType!: UserType;

  @ApiProperty({
    example: false,
    description: 'Whether user has super admin privileges',
  })
  isSuperAdmin!: boolean;

  @ApiProperty({
    example: true,
    description: 'Whether user account is active',
  })
  isActive!: boolean;

  @ApiProperty({
    example: '2024-01-15T08:30:00.000Z',
    description: 'Last login timestamp',
    nullable: true,
  })
  lastLoginAt?: Date;

  @ApiProperty({
    example: 'd4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i8k',
    description: 'Department ID user belongs to',
    nullable: true,
  })
  departmentId?: string;

  @ApiProperty({
    example: 'e4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i9l',
    description: 'Role ID assigned to user',
  })
  roleId!: string;

  @ApiProperty({
    example: {
      id: 'e4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i9l',
      name: 'Doctor',
      permissions: ['patient:read', 'patient:update', 'prescription:create'],
    },
    description: 'User role information',
  })
  role!: {
    id: string;
    name: string;
    permissions: string[];
  };

  @ApiProperty({
    example: ['patient:read', 'patient:update', 'prescription:create'],
    description: 'List of permissions user has access to',
    type: [String],
  })
  permissions!: string[];

  @ApiProperty({
    example: '2024-01-01T00:00:00.000Z',
    description: 'Account creation timestamp',
  })
  createdAt!: Date;

  @ApiProperty({
    example: '2024-01-15T10:30:00.000Z',
    description: 'Last account update timestamp',
  })
  updatedAt!: Date;
}

export class AuthDataDto {
  @ApiProperty({
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    description: 'JWT authentication token',
  })
  token!: string;

  @ApiProperty({
    description: 'User information',
    type: UserResponseDto,
  })
  user!: UserResponseDto;
}

export class LoginResponseDto {
  @ApiProperty({
    example: 200,
    description: 'HTTP status code',
  })
  statusCode!: number;

  @ApiProperty({
    example: 'Login successful',
    description: 'Response message',
  })
  message!: string;

  @ApiProperty({
    description: 'Login response data',
    type: AuthDataDto,
  })
  data!: AuthDataDto;

  @ApiProperty({
    example: '2024-01-15T10:30:00.000Z',
    description: 'Timestamp of the response',
  })
  timestamp!: string;

  @ApiProperty({
    example: '/api/v1/auth/login',
    description: 'Request path',
  })
  path!: string;
}

export class RefreshTokenResponseDto {
  @ApiProperty({
    example: 200,
    description: 'HTTP status code',
  })
  statusCode!: number;

  @ApiProperty({
    example: 'Token refreshed successfully',
    description: 'Response message',
  })
  message!: string;

  @ApiProperty({
    description: 'Refresh token response data',
    type: AuthDataDto,
  })
  data!: AuthDataDto;

  @ApiProperty({
    example: '2024-01-15T10:30:00.000Z',
    description: 'Timestamp of the response',
  })
  timestamp!: string;

  @ApiProperty({
    example: '/api/v1/auth/refresh',
    description: 'Request path',
  })
  path!: string;
}

export class LogoutResponseDto {
  @ApiProperty({
    example: 'Logged out successfully',
    description: 'Success message',
  })
  message!: string;
}
