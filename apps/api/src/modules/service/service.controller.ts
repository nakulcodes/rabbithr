import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Req,
  ForbiddenException,
} from '@nestjs/common';

import { Request } from 'express';
import { ServiceService, ServiceQueryParams } from './service.service';
import { CreateServiceDto, UpdateServiceDto } from '@template/shared';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/rbac/guards';
import { RequirePermissions } from '../../common/rbac/decorators';
import { GetCurrentUser, CurrentUser } from '../../common/decorators/current-user.decorator';
import {
  handleNormalResponse,
  handlePaginatedResponse,
} from '../../common/helpers/response.helper';

@Controller('services')
@UseGuards(JwtAuthGuard, RbacGuard)
export class ServiceController {
  constructor(private readonly serviceService: ServiceService) {}

  @Post()
  @RequirePermissions(['services:create'])
  async create(@Body() createServiceDto: CreateServiceDto, @Req() req: Request) {
    const service = await this.serviceService.create(createServiceDto);
    return handleNormalResponse(service, 'Service created successfully', 201, req.path);
  }

  @Get()
  @RequirePermissions(['services:read', 'services:search'])
  async findAll(
    @Query() query: ServiceQueryParams,
    @Req() req: Request,
    @GetCurrentUser() currentUser: CurrentUser,
  ) {
    // Check if user has read permission (full data) or only search permission (limited data)
    const hasReadPermission =
      currentUser.permissions?.includes('services:read') || currentUser.isSuperAdmin;
    const hasSearchPermission =
      currentUser.permissions?.includes('services:search') || currentUser.isSuperAdmin;

    if (!hasReadPermission && !hasSearchPermission) {
      throw new ForbiddenException('Insufficient permissions');
    }

    const result = await this.serviceService.findAll(query, hasReadPermission);
    return handlePaginatedResponse(
      result.items,
      result.pagination,
      'Services retrieved successfully',
      200,
      req.path,
    );
  }

  @Get(':id')
  @RequirePermissions(['services:read'])
  async findOne(@Param('id') id: string, @Req() req: Request) {
    const service = await this.serviceService.findOne(id);
    return handleNormalResponse(service, 'Service retrieved successfully', 200, req.path);
  }

  @Patch(':id')
  @RequirePermissions(['services:update'])
  async update(
    @Param('id') id: string,
    @Body() updateServiceDto: UpdateServiceDto,
    @Req() req: Request,
  ) {
    // Always use the regular update method which handles all fields including isActive
    const service = await this.serviceService.update(id, updateServiceDto);
    return handleNormalResponse(service, 'Service updated successfully', 200, req.path);
  }

  @Delete(':id')
  @RequirePermissions(['services:delete'])
  async remove(@Param('id') id: string, @Req() req: Request) {
    await this.serviceService.remove(id);
    return handleNormalResponse(null, 'Service deleted successfully', 200, req.path);
  }
}
