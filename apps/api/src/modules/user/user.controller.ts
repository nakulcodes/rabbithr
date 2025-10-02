import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
  Query,
  ForbiddenException,
} from '@nestjs/common';
import { Request } from 'express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiCookieAuth,
  ApiForbiddenResponse,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiConflictResponse,
  ApiQuery,
} from '@nestjs/swagger';
import { UserService } from './user.service';
import {
  CreateUserDto,
  UpdateUserDto,
  UserResponseDto,
  ErrorResponseDto,
  ApiResponseDto,
  PaginatedResponseDto,
} from '@template/shared';
import { UserQueryDto } from '@template/shared';
import { handleNormalResponse, handlePaginatedResponse } from '@src/common/helpers/response.helper';
import { JwtAuthGuard } from '@src/common/guards/jwt-auth.guard';
import { RbacGuard } from '@src/common/rbac/guards';
import { RequirePermissions } from '@src/common/rbac/decorators';
import { GetCurrentUser, CurrentUser } from '@src/common/decorators/current-user.decorator';

@ApiTags('User Management')
@ApiCookieAuth('auth-token')
@Controller('users')
@UseGuards(JwtAuthGuard, RbacGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  @RequirePermissions(['users:create'])
  @ApiOperation({
    summary: 'Create new user',
    description: 'Create a new user account. Requires user:create permission.',
  })
  @ApiBody({
    type: CreateUserDto,
    description: 'User creation data',
    examples: {
      doctor: {
        summary: 'Doctor User',
        description: 'Create a doctor user',
        value: {
          email: 'dr.smith@example.com',
          password: 'SecurePassword123!',
          firstName: 'John',
          lastName: 'Smith',
          userType: 'doctor',
          roleId: 'e4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i9l',
          departmentId: 'd4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i8k',
        },
      },
      receptionist: {
        summary: 'Receptionist User',
        description: 'Create a receptionist user',
        value: {
          email: 'reception@example.com',
          password: 'SecurePassword123!',
          firstName: 'Sarah',
          lastName: 'Johnson',
          userType: 'receptionist',
          roleId: 'f4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i0m',
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'User created successfully',
    type: ApiResponseDto<UserResponseDto>,
  })
  @ApiBadRequestResponse({
    description: 'Invalid request body or validation error',
    type: ErrorResponseDto,
    example: {
      statusCode: 400,
      message: [
        'email must be a valid email',
        'password must be longer than or equal to 6 characters',
      ],
      error: 'Bad Request',
      timestamp: '2024-01-15T10:30:00.000Z',
      path: '/api/v1/users',
    },
  })
  @ApiConflictResponse({
    description: 'User with email already exists',
    type: ErrorResponseDto,
    example: {
      statusCode: 409,
      message: 'User with this email already exists',
      error: 'Conflict',
      timestamp: '2024-01-15T10:30:00.000Z',
      path: '/api/v1/users',
    },
  })
  @ApiForbiddenResponse({
    description: 'Insufficient permissions',
    type: ErrorResponseDto,
    example: {
      statusCode: 403,
      message: 'Requires one of the following permissions: user:create',
      error: 'Forbidden',
      timestamp: '2024-01-15T10:30:00.000Z',
      path: '/api/v1/users',
    },
  })
  async create(@Body() createUserDto: CreateUserDto, @Req() req: Request) {
    const user = await this.userService.create(createUserDto);
    return handleNormalResponse(user, 'User created successfully', 201, req.path);
  }

  @Get()
  @RequirePermissions(['users:read', 'users:search'])
  @ApiOperation({
    summary: 'Get all users',
    description:
      'Retrieve paginated list of users. With users:read permission, returns full user data. With users:search permission, returns limited data for selection purposes.',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (default: 1)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page (default: 10, max: 100)',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search in firstName, lastName, or email',
  })
  @ApiQuery({
    name: 'isActive',
    required: false,
    type: Boolean,
    description: 'Filter by active status',
  })
  @ApiQuery({
    name: 'userType',
    required: false,
    enum: ['doctor', 'optometrist', 'counsellor', 'receptionist', 'pharmacy'],
    description: 'Filter by user type',
  })
  @ApiQuery({ name: 'role', required: false, type: String, description: 'Filter by role name' })
  @ApiResponse({
    status: 200,
    description: 'Users retrieved successfully',
    type: PaginatedResponseDto<UserResponseDto>,
    example: [
      {
        id: 'c4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i7j',
        email: 'john.doe@example.com',
        firstName: 'John',
        lastName: 'Doe',
        userType: 'doctor',
        isSuperAdmin: false,
        isActive: true,
        lastLoginAt: '2024-01-15T08:30:00.000Z',
        departmentId: 'd4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i8k',
        roleId: 'e4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i9l',
        role: {
          id: 'e4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i9l',
          name: 'Doctor',
          permissions: ['patient:read', 'patient:update'],
        },
        permissions: ['patient:read', 'patient:update'],
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-15T10:30:00.000Z',
      },
    ],
  })
  @ApiForbiddenResponse({
    description: 'Insufficient permissions',
    type: ErrorResponseDto,
  })
  async findAll(
    @Query() queryParams: UserQueryDto,
    @Req() req: Request,
    @GetCurrentUser() currentUser: CurrentUser,
  ) {
    // Check if user has read permission (full data) or only search permission (limited data)
    const hasReadPermission =
      currentUser.permissions?.includes('users:read') || currentUser.isSuperAdmin;
    const hasSearchPermission =
      currentUser.permissions?.includes('users:search') || currentUser.isSuperAdmin;

    if (!hasReadPermission && !hasSearchPermission) {
      throw new ForbiddenException('Insufficient permissions');
    }

    const result = await this.userService.findAll(queryParams, hasReadPermission);

    return handlePaginatedResponse(
      result.items,
      {
        page: queryParams.page || 1,
        limit: queryParams.limit || 10,
        total: result.total,
      },
      'Users retrieved successfully',
      200,
      req.path,
    );
  }

  @Get(':id')
  @RequirePermissions(['users:read'])
  @ApiOperation({
    summary: 'Get user by ID',
    description: 'Retrieve a specific user by their ID. Requires user:read permission.',
  })
  @ApiParam({
    name: 'id',
    description: 'User UUID',
    example: 'c4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i7j',
    format: 'uuid',
  })
  @ApiResponse({
    status: 200,
    description: 'User retrieved successfully',
    type: ApiResponseDto<UserResponseDto>,
  })
  @ApiNotFoundResponse({
    description: 'User not found',
    type: ErrorResponseDto,
    example: {
      statusCode: 404,
      message: 'User not found',
      error: 'Not Found',
      timestamp: '2024-01-15T10:30:00.000Z',
      path: '/api/v1/users/c4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i7j',
    },
  })
  @ApiForbiddenResponse({
    description: 'Insufficient permissions',
    type: ErrorResponseDto,
  })
  async findOne(@Param('id') id: string, @Req() req: Request) {
    const user = await this.userService.findOne(id);
    return handleNormalResponse(user, 'User retrieved successfully', 200, req.path);
  }

  @Patch(':id')
  @RequirePermissions(['users:update'])
  @ApiOperation({
    summary: 'Update user',
    description:
      'Update user information. Cannot edit super admin users (except by themselves). Requires user:update permission.',
  })
  @ApiParam({
    name: 'id',
    description: 'User UUID to update',
    example: 'c4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i7j',
    format: 'uuid',
  })
  @ApiBody({
    type: UpdateUserDto,
    description: 'User update data (partial)',
    examples: {
      basicInfo: {
        summary: 'Update basic info',
        description: 'Update user name and contact',
        value: {
          firstName: 'Jane',
          lastName: 'Smith',
          email: 'jane.smith@example.com',
        },
      },
      roleChange: {
        summary: 'Change user role',
        description: 'Update user role and department',
        value: {
          roleId: 'f4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i0m',
          departmentId: 'g4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i1n',
        },
      },
      deactivate: {
        summary: 'Deactivate user',
        description: 'Disable user account',
        value: {
          isActive: false,
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'User updated successfully',
    type: ApiResponseDto<UserResponseDto>,
  })
  @ApiBadRequestResponse({
    description: 'Invalid request body or cannot edit super admin',
    type: ErrorResponseDto,
    example: {
      statusCode: 400,
      message: 'Cannot edit super admin user',
      error: 'Bad Request',
      timestamp: '2024-01-15T10:30:00.000Z',
      path: '/api/v1/users/c4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i7j',
    },
  })
  @ApiNotFoundResponse({
    description: 'User not found',
    type: ErrorResponseDto,
  })
  @ApiConflictResponse({
    description: 'Email already in use',
    type: ErrorResponseDto,
  })
  @ApiForbiddenResponse({
    description: 'Insufficient permissions',
    type: ErrorResponseDto,
  })
  async update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
    @GetCurrentUser('id') currentUserId: string,
    @Req() req: Request,
  ) {
    const user = await this.userService.update(id, updateUserDto, currentUserId);
    return handleNormalResponse(user, 'User updated successfully', 200, req.path);
  }

  @Delete(':id')
  @RequirePermissions(['users:delete'])
  @ApiOperation({
    summary: 'Delete user',
    description:
      'Soft delete a user account. Cannot delete own account or super admin users. Requires user:delete permission.',
  })
  @ApiParam({
    name: 'id',
    description: 'User UUID to delete',
    example: 'c4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i7j',
    format: 'uuid',
  })
  @ApiResponse({
    status: 200,
    description: 'User deleted successfully',
    type: ApiResponseDto<null>,
  })
  @ApiBadRequestResponse({
    description: 'Cannot delete own account or super admin user',
    type: ErrorResponseDto,
    example: {
      statusCode: 400,
      message: 'Cannot delete your own account',
      error: 'Bad Request',
      timestamp: '2024-01-15T10:30:00.000Z',
      path: '/api/v1/users/c4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i7j',
    },
  })
  @ApiNotFoundResponse({
    description: 'User not found',
    type: ErrorResponseDto,
  })
  @ApiForbiddenResponse({
    description: 'Insufficient permissions',
    type: ErrorResponseDto,
  })
  async remove(
    @Param('id') id: string,
    @GetCurrentUser('id') currentUserId: string,
    @Req() req: Request,
  ) {
    await this.userService.remove(id, currentUserId);
    return handleNormalResponse(null, 'User deleted successfully', 200, req.path);
  }
}
