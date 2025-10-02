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
import { PatientService } from './patient.service';
import { CreatePatientDto, UpdatePatientDto, PatientQueryDto } from '@template/shared';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/rbac/guards';
import { RequirePermissions } from '../../common/rbac/decorators';
import { GetCurrentUser } from '../../common/decorators/current-user.decorator';
import {
  handleNormalResponse,
  handlePaginatedResponse,
} from '../../common/helpers/response.helper';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('patients')
@UseGuards(JwtAuthGuard, RbacGuard)
export class PatientController {
  constructor(private readonly patientService: PatientService) {}

  @Post()
  @RequirePermissions(['patients:create'])
  async create(@Body() createPatientDto: CreatePatientDto, @Req() req: Request) {
    const patient = await this.patientService.create(createPatientDto);
    return handleNormalResponse(patient, 'Patient created successfully', 201, req.path);
  }

  @Get()
  @RequirePermissions(['patients:read', 'patients:search'])
  async findAll(
    @Query() query: PatientQueryDto,
    @Req() req: Request,
    @GetCurrentUser() currentUser: CurrentUser,
  ) {
    // Check if user has read permission (full data) or only search permission (limited data)
    const hasReadPermission =
      currentUser.permissions?.includes('patients:read') || currentUser.isSuperAdmin;
    const hasSearchPermission =
      currentUser.permissions?.includes('patients:search') || currentUser.isSuperAdmin;

    if (!hasReadPermission && !hasSearchPermission) {
      throw new ForbiddenException('Insufficient permissions');
    }

    // If 'q' parameter is present, use search functionality for referral search
    if (query.q) {
      const searchResult = await this.patientService.searchPatients(
        {
          q: query.q,
          limit: query.limit || 20,
          offset: ((query.page || 1) - 1) * (query.limit || 20),
          ...(query.excludeId && { excludeId: query.excludeId }),
        },
        hasReadPermission,
      );
      return handlePaginatedResponse(
        searchResult.items,
        searchResult.pagination,
        'Patients retrieved successfully',
        200,
        req.path,
      );
    }

    // Otherwise use regular listing with filters
    const result = await this.patientService.findAll(query, hasReadPermission);
    return handlePaginatedResponse(
      result.items,
      result.pagination,
      'Patients retrieved successfully',
      200,
      req.path,
    );
  }

  @Get(':id')
  @RequirePermissions(['patients:read'])
  async findOne(@Param('id') id: string, @Req() req: Request) {
    const patient = await this.patientService.findOne(id);
    return handleNormalResponse(patient, 'Patient retrieved successfully', 200, req.path);
  }

  @Patch(':id')
  @RequirePermissions(['patients:update'])
  async update(
    @Param('id') id: string,
    @Body() updatePatientDto: UpdatePatientDto,
    @Req() req: Request,
  ) {
    // Always use the regular update method which handles all fields including isActive
    const patient = await this.patientService.update(id, updatePatientDto);
    return handleNormalResponse(patient, 'Patient updated successfully', 200, req.path);
  }

  @Delete(':id')
  @RequirePermissions(['patients:delete'])
  async remove(@Param('id') id: string, @Req() req: Request) {
    await this.patientService.remove(id);
    return handleNormalResponse(null, 'Patient deleted successfully', 200, req.path);
  }

  @Get(':id/referral-stats')
  @RequirePermissions(['patients:read'])
  async getReferralStats(@Param('id') id: string, @Req() _req: Request) {
    const result = await this.patientService.getPatientReferralStats(id);
    return result;
  }
}
