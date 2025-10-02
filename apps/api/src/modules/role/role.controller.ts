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
import { RoleService } from './role.service';
import { CreateRoleDto, UpdateRoleDto, RoleResponseDto } from '@template/shared';
import { ErrorResponseDto, ApiResponseDto, PaginatedResponseDto } from '@template/shared';
import { PaginationQueryDto } from '@template/shared';
import { handleNormalResponse, handlePaginatedResponse } from '@src/common/helpers/response.helper';
import { JwtAuthGuard } from '@src/common/guards/jwt-auth.guard';
import { RbacGuard } from '@src/common/rbac/guards';
import { RequirePermissions } from '@src/common/rbac/decorators';
import { GetCurrentUser, CurrentUser } from '@src/common/decorators/current-user.decorator';

@ApiTags('Role Management')
@ApiCookieAuth('auth-token')
@Controller('roles')
@UseGuards(JwtAuthGuard, RbacGuard)
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @Post()
  @RequirePermissions(['roles:create'])
  @ApiOperation({
    summary: 'Create new role',
    description: 'Create a new role with specified permissions. Requires role:create permission.',
  })
  @ApiBody({
    type: CreateRoleDto,
    description: 'Role creation data',
    examples: {
      nurse: {
        summary: 'Nurse Role',
        description: 'Create a nurse role with basic patient care permissions',
        value: {
          name: 'Nurse',
          description: 'Nursing staff with patient care responsibilities',
          permissions: ['patient:read', 'patient:update', 'appointment:read', 'prescription:read'],
        },
      },
      manager: {
        summary: 'Manager Role',
        description: 'Create a manager role with administrative permissions',
        value: {
          name: 'Department Manager',
          description: 'Department management role with staff oversight',
          permissions: ['user:read', 'user:list', 'patient:read', 'patient:list', 'reports:view'],
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Role created successfully',
    type: ApiResponseDto<RoleResponseDto>,
  })
  @ApiBadRequestResponse({
    description: 'Invalid permissions or validation error',
    type: ErrorResponseDto,
    example: {
      statusCode: 400,
      message: 'Invalid permissions: invalid:permission',
      error: 'Bad Request',
      timestamp: '2024-01-15T10:30:00.000Z',
      path: '/api/v1/roles',
    },
  })
  @ApiConflictResponse({
    description: 'Role with name already exists',
    type: ErrorResponseDto,
    example: {
      statusCode: 409,
      message: 'Role with this name already exists',
      error: 'Conflict',
      timestamp: '2024-01-15T10:30:00.000Z',
      path: '/api/v1/roles',
    },
  })
  @ApiForbiddenResponse({
    description: 'Insufficient permissions',
    type: ErrorResponseDto,
  })
  async create(@Body() createRoleDto: CreateRoleDto, @Req() req: Request) {
    const role = await this.roleService.create(createRoleDto);
    return handleNormalResponse(role, 'Role created successfully', 201, req.path);
  }

  @Get()
  @RequirePermissions(['roles:read', 'roles:search'])
  @ApiOperation({
    summary: 'Get all roles',
    description:
      'Retrieve paginated list of roles. With roles:read permission, returns full role data. With roles:search permission, returns limited data for selection purposes.',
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
  @ApiResponse({
    status: 200,
    description: 'Roles retrieved successfully',
    type: PaginatedResponseDto<RoleResponseDto>,
    example: [
      {
        id: 'e4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i9l',
        name: 'Doctor',
        description: 'Medical doctor with full patient care access',
        permissions: ['patient:read', 'patient:update', 'prescription:create'],
        isSystem: false,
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
    @Query() paginationQuery: PaginationQueryDto,
    @Req() req: Request,
    @GetCurrentUser() currentUser: CurrentUser,
  ) {
    // Check if user has read permission (full data) or only search permission (limited data)
    const hasReadPermission =
      currentUser.permissions?.includes('roles:read') || currentUser.isSuperAdmin;
    const hasSearchPermission =
      currentUser.permissions?.includes('roles:search') || currentUser.isSuperAdmin;

    if (!hasReadPermission && !hasSearchPermission) {
      throw new ForbiddenException('Insufficient permissions');
    }

    const { page = 1, limit = 10 } = paginationQuery;
    const result = await this.roleService.findAll(page, limit, hasReadPermission);

    return handlePaginatedResponse(
      result.items,
      { page, limit, total: result.total },
      'Roles retrieved successfully',
      200,
      req.path,
    );
  }

  @Get('permissions')
  @RequirePermissions(['roles:read'])
  @ApiOperation({
    summary: 'Get available permissions',
    description:
      'Retrieve all available permissions that can be assigned to roles. Requires role:read permission.',
  })
  @ApiResponse({
    status: 200,
    description: 'Available permissions retrieved successfully',
    type: ApiResponseDto<string[]>,
    example: [
      'user:create',
      'user:read',
      'user:update',
      'user:delete',
      'user:list',
      'role:create',
      'role:read',
      'role:update',
      'role:delete',
      'role:list',
      'patient:create',
      'patient:read',
      'patient:update',
      'patient:delete',
      'patient:list',
    ],
  })
  @ApiForbiddenResponse({
    description: 'Insufficient permissions',
    type: ErrorResponseDto,
  })
  async getPermissions(@Req() req: Request) {
    const permissions = await this.roleService.getPermissions();
    return handleNormalResponse(
      permissions,
      'Available permissions retrieved successfully',
      200,
      req.path,
    );
  }

  @Get(':id')
  @RequirePermissions(['roles:read'])
  @ApiOperation({
    summary: 'Get role by ID',
    description: 'Retrieve a specific role by its ID. Requires role:read permission.',
  })
  @ApiParam({
    name: 'id',
    description: 'Role UUID',
    example: 'e4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i9l',
    format: 'uuid',
  })
  @ApiResponse({
    status: 200,
    description: 'Role retrieved successfully',
    type: ApiResponseDto<RoleResponseDto>,
  })
  @ApiNotFoundResponse({
    description: 'Role not found',
    type: ErrorResponseDto,
    example: {
      statusCode: 404,
      message: 'Role not found',
      error: 'Not Found',
      timestamp: '2024-01-15T10:30:00.000Z',
      path: '/api/v1/roles/e4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i9l',
    },
  })
  @ApiForbiddenResponse({
    description: 'Insufficient permissions',
    type: ErrorResponseDto,
  })
  async findOne(@Param('id') id: string, @Req() req: Request) {
    const role = await this.roleService.findOne(id);
    return handleNormalResponse(role, 'Role retrieved successfully', 200, req.path);
  }

  @Patch(':id')
  @RequirePermissions(['roles:update'])
  @ApiOperation({
    summary: 'Update role',
    description:
      'Update role information and permissions. Cannot edit system roles. Requires role:update permission.',
  })
  @ApiParam({
    name: 'id',
    description: 'Role UUID to update',
    example: 'e4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i9l',
    format: 'uuid',
  })
  @ApiBody({
    type: UpdateRoleDto,
    description: 'Role update data (partial)',
    examples: {
      addPermissions: {
        summary: 'Add permissions',
        description: 'Add new permissions to existing role',
        value: {
          permissions: [
            'patient:read',
            'patient:update',
            'patient:create',
            'appointment:read',
            'prescription:read',
          ],
        },
      },
      updateName: {
        summary: 'Update name and description',
        description: 'Change role name and description',
        value: {
          name: 'Senior Nurse',
          description: 'Senior nursing staff with advanced responsibilities',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Role updated successfully',
    type: ApiResponseDto<RoleResponseDto>,
  })
  @ApiBadRequestResponse({
    description: 'Invalid permissions or cannot edit system role',
    type: ErrorResponseDto,
    example: {
      statusCode: 400,
      message: 'Cannot edit system roles',
      error: 'Bad Request',
      timestamp: '2024-01-15T10:30:00.000Z',
      path: '/api/v1/roles/e4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i9l',
    },
  })
  @ApiNotFoundResponse({
    description: 'Role not found',
    type: ErrorResponseDto,
  })
  @ApiConflictResponse({
    description: 'Role name already in use',
    type: ErrorResponseDto,
  })
  @ApiForbiddenResponse({
    description: 'Insufficient permissions',
    type: ErrorResponseDto,
  })
  async update(@Param('id') id: string, @Body() updateRoleDto: UpdateRoleDto, @Req() req: Request) {
    const role = await this.roleService.update(id, updateRoleDto);
    return handleNormalResponse(role, 'Role updated successfully', 200, req.path);
  }

  @Delete(':id')
  @RequirePermissions(['roles:delete'])
  @ApiOperation({
    summary: 'Delete role',
    description:
      'Soft delete a role. Cannot delete system roles or roles assigned to users. Requires role:delete permission.',
  })
  @ApiParam({
    name: 'id',
    description: 'Role UUID to delete',
    example: 'e4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i9l',
    format: 'uuid',
  })
  @ApiResponse({
    status: 200,
    description: 'Role deleted successfully',
    type: ApiResponseDto<null>,
  })
  @ApiBadRequestResponse({
    description: 'Cannot delete system role or role in use',
    type: ErrorResponseDto,
    example: {
      statusCode: 400,
      message: 'Cannot delete system roles',
      error: 'Bad Request',
      timestamp: '2024-01-15T10:30:00.000Z',
      path: '/api/v1/roles/e4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i9l',
    },
  })
  @ApiNotFoundResponse({
    description: 'Role not found',
    type: ErrorResponseDto,
  })
  @ApiForbiddenResponse({
    description: 'Insufficient permissions',
    type: ErrorResponseDto,
  })
  async remove(@Param('id') id: string, @Req() req: Request) {
    await this.roleService.remove(id);
    return handleNormalResponse(null, 'Role deleted successfully', 200, req.path);
  }
}
