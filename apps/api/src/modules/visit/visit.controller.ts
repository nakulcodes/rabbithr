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
} from '@nestjs/common';
import { Request } from 'express';
import { VisitService, VisitQueryParams } from './visit.service';
import { CreateVisitDto, UpdateVisitDto } from '@template/shared';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/rbac/guards';
import { RequirePermissions } from '../../common/rbac/decorators';
import { GetCurrentUser } from '../../common/decorators/current-user.decorator';
import {
  handleNormalResponse,
  handlePaginatedResponse,
} from '../../common/helpers/response.helper';

@Controller('visits')
@UseGuards(JwtAuthGuard, RbacGuard)
export class VisitController {
  constructor(private readonly visitService: VisitService) {}

  @Post()
  @RequirePermissions(['visits:create'])
  async create(
    @Body() createVisitDto: CreateVisitDto,
    @GetCurrentUser('id') currentUserId: string,
    @Req() req: Request,
  ) {
    let visit;
    let message = 'Visit created successfully';

    // Handle walk-in visits (RESTful approach using visitType)
    if (createVisitDto.visitType === 'walk_in') {
      // Ensure required fields for walk-in visits
      const walkInData = {
        ...createVisitDto,
        assignedUserId: createVisitDto.assignedUserId!,
        chiefComplaint: createVisitDto.chiefComplaint!,
      };
      visit = await this.visitService.createWalkInVisit(walkInData, currentUserId);
      message = 'Walk-in visit created successfully';
    } else {
      visit = await this.visitService.create(createVisitDto, currentUserId);
    }

    return handleNormalResponse(visit, message, 201, req.path);
  }

  @Get()
  @RequirePermissions(['visits:read'])
  async findAll(@Query() query: VisitQueryParams, @Req() req: Request) {
    const result = await this.visitService.findAll(query);
    return handlePaginatedResponse(
      result.items,
      result.pagination,
      'Visits retrieved successfully',
      200,
      req.path,
    );
  }

  @Get(':id')
  @RequirePermissions(['visits:read'])
  async findOne(@Param('id') id: string, @Req() req: Request) {
    const visit = await this.visitService.findOne(id);
    return handleNormalResponse(visit, 'Visit retrieved successfully', 200, req.path);
  }

  @Patch(':id')
  @RequirePermissions(['visits:update'])
  async update(
    @Param('id') id: string,
    @Body() updateVisitDto: UpdateVisitDto,
    @Req() req: Request,
  ) {
    let visit;
    let message = 'Visit updated successfully';

    // Handle status changes (RESTful approach)
    if (updateVisitDto.status) {
      switch (updateVisitDto.status) {
        case 'confirmed':
          visit = await this.visitService.confirm(id);
          message = 'Visit confirmed successfully';
          break;
        case 'completed':
          visit = await this.visitService.complete(id);
          message = 'Visit completed successfully';
          break;
        default:
          visit = await this.visitService.update(id, updateVisitDto);
          break;
      }
    }
    // Handle conversion (RESTful approach)
    else if (updateVisitDto.convertedByUserId) {
      visit = await this.visitService.convertToVisit(id, updateVisitDto.convertedByUserId);
      message = 'Visit converted successfully';
    }
    // Regular update
    else {
      visit = await this.visitService.update(id, updateVisitDto);
    }

    return handleNormalResponse(visit, message, 200, req.path);
  }

  @Delete(':id')
  @RequirePermissions(['visits:delete'])
  async remove(@Param('id') id: string, @Req() req: Request) {
    await this.visitService.remove(id);
    return handleNormalResponse(null, 'Visit deleted successfully', 200, req.path);
  }

  @Get('patients/:patientId/history')
  @RequirePermissions(['visits:read'])
  async getPatientVisitHistory(
    @Param('patientId') patientId: string,
    @Query() query: VisitQueryParams,
    @Req() req: Request,
  ) {
    const result = await this.visitService.getPatientVisitHistory(patientId, query);
    return handlePaginatedResponse(
      result.items,
      result.pagination,
      'Patient visit history retrieved successfully',
      200,
      req.path,
    );
  }
}
