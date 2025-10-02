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
import { GetCurrentUser, CurrentUser } from '../../common/decorators/current-user.decorator';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/rbac/guards';
import { RequirePermissions } from '../../common/rbac/decorators';
import { QueueService } from './queue.service';
import { CreateQueueDto, UpdateQueueDto, QueueQueryDto } from '@template/shared';
import { QueueStatus } from '../../db/entities/queue.entity';
import { handleNormalResponse } from '../../common/helpers/response.helper';
import { Request } from 'express';

@ApiTags('Queue Management')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('queue')
export class QueueController {
  constructor(private readonly queueService: QueueService) {}

  @Post()
  @RequirePermissions(['queue:create'])
  @ApiOperation({ summary: 'Add patient to queue' })
  @ApiResponse({ status: 201, description: 'Patient added to queue successfully' })
  async create(@Body() createQueueDto: CreateQueueDto) {
    return await this.queueService.create(createQueueDto);
  }

  @Get()
  @RequirePermissions(['queue:read'])
  @ApiOperation({ summary: 'Get queue records with filters' })
  @ApiResponse({ status: 200, description: 'List of queue records' })
  async findAll(
    @Query() query: QueueQueryDto,
    @Req() req: Request,
    @GetCurrentUser() user: CurrentUser,
  ) {
    let data;

    // Handle RESTful filtering with query parameters
    if (query.assignedUserId === 'current' || query.assignedUserId === 'me') {
      // GET /queue?assignedUserId=current (replaces /my-queue)
      if (query.status === 'active') {
        // GET /queue?assignedUserId=current&status=active (replaces /my-active-queue)
        data = await this.queueService.getMyActiveQueue(user.id, user.isSuperAdmin);
      } else {
        data = await this.queueService.getMyQueue(user.id, user.isSuperAdmin);
      }
    } else if (query.queueNumber) {
      // GET /queue?queueNumber=X (replaces /number/:queueNumber)
      const queueData = await this.queueService.findByQueueNumber(query.queueNumber);
      data = [queueData]; // Wrap in array for consistent response format
    } else if (query.myQueue) {
      // Legacy support - will be deprecated
      data = await this.queueService.findByAssignedUser(user.id);
    } else if (query.today) {
      data = await this.queueService.findTodaysQueues(query.type);
    } else if (query.status === QueueStatus.WAITING) {
      data = await this.queueService.findWaitingQueues(query.type);
    } else if (query.patientId) {
      data = await this.queueService.findByPatientId(query.patientId);
    } else if (query.assignedUserId) {
      data = await this.queueService.findByAssignedUser(query.assignedUserId);
    } else if (query.type) {
      data = await this.queueService.findByQueueType(query.type);
    } else if (query.status) {
      // Handle special status values and enum casting
      if (query.status === 'active') {
        // For general active queues (all users), use waiting + called + in_progress statuses
        const waitingQueues = await this.queueService.findByStatus(QueueStatus.WAITING);
        const calledQueues = await this.queueService.findByStatus(QueueStatus.CALLED);
        const inProgressQueues = await this.queueService.findByStatus(QueueStatus.IN_PROGRESS);
        data = [...waitingQueues, ...calledQueues, ...inProgressQueues];
      } else {
        // Cast string to QueueStatus enum for valid enum values
        data = await this.queueService.findByStatus(query.status as QueueStatus);
      }
    } else {
      data = await this.queueService.findAll();
    }

    return handleNormalResponse(
      {
        items: data,
        pagination: {
          page: 1,
          limit: data.length,
          total: data.length,
          totalPages: 1,
        },
      },
      'Queue records retrieved successfully',
      200,
      req.path,
    );
  }

  @Get('statistics')
  @RequirePermissions(['queue:read'])
  @ApiOperation({
    summary: 'Get queue statistics',
    description:
      'Get global statistics or user-specific statistics using query parameter ?assignedUserId=userId',
  })
  @ApiResponse({ status: 200, description: 'Queue statistics' })
  async getStatistics(
    @Query('assignedUserId') assignedUserId: string,
    @GetCurrentUser() user: CurrentUser,
    @Req() req: Request,
  ) {
    let stats;

    if (assignedUserId === 'current' || assignedUserId === 'me') {
      // GET /queue/statistics?assignedUserId=current (replaces /my-stats)
      stats = await this.queueService.getMyQueueStats(user.id, user.isSuperAdmin);
    } else if (assignedUserId) {
      // GET /queue/statistics?assignedUserId={userId} - get stats for specific user
      // Only allow admins to view other user's stats
      if (!user.isSuperAdmin && !user.permissions?.includes('queue:admin')) {
        throw new ForbiddenException('You do not have permission to view other user statistics');
      }
      stats = await this.queueService.getMyQueueStats(assignedUserId, false);
    } else {
      // GET /queue/statistics - get global stats
      stats = await this.queueService.getQueueStats();
    }

    return handleNormalResponse(stats, 'Queue statistics retrieved successfully', 200, req.path);
  }

  @Get(':id')
  @RequirePermissions(['queue:read'])
  @ApiOperation({ summary: 'Get queue record by ID' })
  @ApiResponse({ status: 200, description: 'Queue record retrieved successfully' })
  async findOne(@Param('id') id: string) {
    return await this.queueService.findById(id);
  }

  @Patch(':id')
  @RequirePermissions(['queue:update'])
  @ApiOperation({ summary: 'Update queue record' })
  @ApiResponse({ status: 200, description: 'Queue record updated successfully' })
  async update(@Param('id') id: string, @Body() updateQueueDto: UpdateQueueDto) {
    return await this.queueService.update(id, updateQueueDto);
  }

  @Delete(':id')
  @RequirePermissions(['queue:delete'])
  @ApiOperation({ summary: 'Delete queue record' })
  @ApiResponse({ status: 200, description: 'Queue record deleted successfully' })
  async remove(@Param('id') id: string) {
    return await this.queueService.remove(id);
  }

  @Post(':id/checkout')
  @RequirePermissions(['queue:update'])
  @ApiOperation({ summary: 'Check out patient (complete or transfer)' })
  @ApiResponse({ status: 200, description: 'Patient checked out successfully' })
  async checkout(
    @Param('id') id: string,
    @Body() body: { action: 'complete' | 'transfer'; transferToUserId?: string; notes?: string },
    @Req() req: Request,
  ) {
    const result = await this.queueService.checkOutPatient(
      id,
      body.action,
      body.transferToUserId,
      body.notes,
    );

    return handleNormalResponse(
      result,
      body.action === 'complete'
        ? 'Patient service completed successfully'
        : 'Patient transferred successfully',
      200,
      req.path,
    );
  }

  // Admin-specific endpoints
  @Get('admin/all')
  @RequirePermissions(['queue:admin'])
  @ApiOperation({ summary: 'Get all queues (admin only)' })
  @ApiResponse({ status: 200, description: 'All queue records retrieved successfully' })
  async getAllQueuesForAdmin(@Req() req: Request) {
    const data = await this.queueService.getAllQueuesForAdmin();

    return handleNormalResponse(
      {
        items: data,
        pagination: {
          page: 1,
          limit: data.length,
          total: data.length,
          totalPages: 1,
        },
      },
      'All queue records retrieved successfully',
      200,
      req.path,
    );
  }

  @Get('admin/user/:userId')
  @RequirePermissions(['queue:admin'])
  @ApiOperation({ summary: 'Get queues for specific user (admin only)' })
  @ApiResponse({ status: 200, description: 'User queue records retrieved successfully' })
  async getQueuesByUserForAdmin(@Param('userId') userId: string, @Req() req: Request) {
    const data = await this.queueService.getQueuesByUserForAdmin(userId);

    return handleNormalResponse(
      {
        items: data,
        pagination: {
          page: 1,
          limit: data.length,
          total: data.length,
          totalPages: 1,
        },
      },
      'User queue records retrieved successfully',
      200,
      req.path,
    );
  }

  @Get('admin/stats/global')
  @RequirePermissions(['queue:admin'])
  @ApiOperation({ summary: 'Get global queue statistics (admin only)' })
  @ApiResponse({ status: 200, description: 'Global queue statistics retrieved successfully' })
  async getGlobalStats(@Req() req: Request) {
    const stats = await this.queueService.getQueueStats();

    return handleNormalResponse(
      stats,
      'Global queue statistics retrieved successfully',
      200,
      req.path,
    );
  }

  // Note: callNext method needs to be implemented in service
  // @Post('call-next/:queueType')
  // @RequirePermissions(['queue:update'])
  // @ApiOperation({ summary: 'Call next patient in queue' })
  // @ApiResponse({ status: 200, description: 'Next patient called successfully' })
  // async callNext(
  //   @Param('queueType') queueType: QueueType,
  //   @GetCurrentUser() user: CurrentUser,
  // ) {
  //   return await this.queueService.callNext(queueType, user.id);
  // }

  // Note: completeQueue method needs to be implemented in service
  // @Post(':id/complete')
  // @RequirePermissions(['queue:update'])
  // @ApiOperation({ summary: 'Mark queue item as completed' })
  // @ApiResponse({ status: 200, description: 'Queue item marked as completed' })
  // async complete(@Param('id') id: string, @GetCurrentUser() user: CurrentUser) {
  //   return await this.queueService.completeQueue(id, user.id);
  // }
}
