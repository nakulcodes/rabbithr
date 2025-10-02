import { Injectable, NotFoundException } from '@nestjs/common';
import { VisitRepository } from '../../db/repositories/visit.repository';
import { PatientRepository } from '../../db/repositories/patient.repository';
import { ServiceRepository } from '../../db/repositories/service.repository';
import { UserRepository } from '../../db/repositories/user.repository';
import { QueueRepository } from '../../db/repositories/queue.repository';
import {
  Visit,
  VisitType,
  VisitStatus,
  Priority,
  VisitService as VisitServiceEntity,
} from '../../db/entities/visit.entity';
import {
  CreateVisitDto,
  UpdateVisitDto,
  VisitResponseDto,
  VisitPriority,
  VisitStatus as VisitStatusDto,
} from '@template/shared';
import { QueueService } from '../queue/queue.service';
import { QueueType } from '../../db/entities/queue.entity';

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// VisitServiceData interface removed as it was unused

export interface VisitQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  patientId?: string;
  serviceId?: string;
  startDate?: string;
  endDate?: string;
  priority?: string;
  visitType?: string;
}

@Injectable()
export class VisitService {
  constructor(
    private readonly visitRepository: VisitRepository,
    private readonly patientRepository: PatientRepository,
    private readonly serviceRepository: ServiceRepository,
    private readonly userRepository: UserRepository,
    private readonly queueRepository: QueueRepository,
    private readonly queueService: QueueService,
  ) {}

  private determineQueueTypeFromUserType(userType: string): QueueType {
    const userTypeLower = userType.toLowerCase();

    if (userTypeLower.includes('receptionist') || userTypeLower.includes('registration')) {
      return QueueType.REGISTRATION;
    } else if (userTypeLower.includes('optometrist') || userTypeLower.includes('optometry')) {
      return QueueType.OPTOMETRIST;
    } else if (userTypeLower.includes('doctor') || userTypeLower.includes('physician')) {
      return QueueType.DOCTOR;
    } else if (userTypeLower.includes('billing') || userTypeLower.includes('cashier')) {
      return QueueType.BILLING;
    } else if (userTypeLower.includes('pharmacy') || userTypeLower.includes('pharmacist')) {
      return QueueType.PHARMACY;
    } else if (
      userTypeLower.includes('investigation') ||
      userTypeLower.includes('lab') ||
      userTypeLower.includes('technician')
    ) {
      return QueueType.INVESTIGATION;
    } else if (userTypeLower.includes('emergency') || userTypeLower.includes('nurse')) {
      return QueueType.EMERGENCY;
    } else {
      // Default to registration for unrecognized user types
      return QueueType.REGISTRATION;
    }
  }

  // Remove the generateVisitNumber method as it's now handled by the repository

  private mapDtoStatusToEntity(status?: VisitStatusDto) {
    const statusMapping: Record<VisitStatusDto, VisitStatus> = {
      [VisitStatusDto.SCHEDULED]: VisitStatus.SCHEDULED,
      [VisitStatusDto.CONFIRMED]: VisitStatus.CONFIRMED,
      [VisitStatusDto.IN_PROGRESS]: VisitStatus.IN_PROGRESS,
      [VisitStatusDto.COMPLETED]: VisitStatus.COMPLETED,
      [VisitStatusDto.CANCELLED]: VisitStatus.CANCELLED,
      [VisitStatusDto.NO_SHOW]: VisitStatus.NO_SHOW,
    };

    return status ? statusMapping[status] : VisitStatus.SCHEDULED;
  }

  private mapDtoPriorityToEntity(priority?: VisitPriority) {
    const priorityMapping: Record<VisitPriority, Priority> = {
      [VisitPriority.LOW]: Priority.LOW,
      [VisitPriority.MEDIUM]: Priority.NORMAL,
      [VisitPriority.HIGH]: Priority.HIGH,
      [VisitPriority.URGENT]: Priority.URGENT,
    };
    return priority ? priorityMapping[priority] : Priority.NORMAL;
  }

  private mapDtoPriorityToQueuePriority(priority?: VisitPriority): Priority {
    const priorityMapping: Record<VisitPriority, Priority> = {
      [VisitPriority.LOW]: Priority.LOW,
      [VisitPriority.MEDIUM]: Priority.NORMAL,
      [VisitPriority.HIGH]: Priority.HIGH,
      [VisitPriority.URGENT]: Priority.URGENT,
    };

    return priority ? priorityMapping[priority] : Priority.NORMAL;
  }

  async create(createVisitDto: CreateVisitDto, createdByUserId: string): Promise<VisitResponseDto> {
    // Verify patient exists
    const patient = await this.patientRepository.findById(createVisitDto.patientId);
    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    // Verify service exists
    const service = await this.serviceRepository.findById(createVisitDto.serviceId);
    if (!service) {
      throw new NotFoundException('Service not found');
    }

    // Get assigned user from service
    const doctorId = service.assignedUserId;

    // Generate unique visit number
    const visitNumber = await this.visitRepository.generateVisitNumber();

    // Create visit
    const visitData: Partial<Visit> = {
      visitNumber,
      visitType: VisitType.SCHEDULED,
      status: VisitStatus.SCHEDULED,
      priority: this.mapDtoPriorityToEntity(createVisitDto.priority),
      patientId: createVisitDto.patientId,
      scheduledAt: createVisitDto.scheduledAt ? new Date(createVisitDto.scheduledAt) : new Date(),
      chiefComplaint: createVisitDto.chiefComplaint,
      createdByUserId: createdByUserId,
    };

    if (createVisitDto.reason) {
      visitData.reasonForVisit = createVisitDto.reason;
    }

    if (createVisitDto.notes) {
      visitData.notes = createVisitDto.notes;
    }

    // Create visit service data
    const visitService = new VisitServiceEntity();
    visitService.serviceId = createVisitDto.serviceId;
    visitService.priceAtTimeOfService = service.price;
    visitService.quantity = 1;
    visitService.totalAmount = service.price;
    visitService.finalAmount = service.price;
    visitService.currency = 'INR';
    if (doctorId) {
      visitService.performedByUserId = doctorId;
    }

    // Create visit with services using cascade
    visitData.visitServices = [visitService];

    const savedVisit = await this.visitRepository.create(visitData);

    // Add additional services if provided
    if (createVisitDto.serviceIds && createVisitDto.serviceIds.length > 0) {
      for (const serviceId of createVisitDto.serviceIds) {
        if (serviceId !== createVisitDto.serviceId) {
          // Skip primary service as it's already added
          const additionalService = await this.serviceRepository.findById(serviceId);

          if (additionalService) {
            const additionalVisitService = new VisitServiceEntity();
            additionalVisitService.serviceId = serviceId;
            additionalVisitService.priceAtTimeOfService = additionalService.price;
            additionalVisitService.quantity = 1;
            additionalVisitService.totalAmount = additionalService.price;
            additionalVisitService.finalAmount = additionalService.price;
            additionalVisitService.currency = 'INR';
            if (additionalService.assignedUserId) {
              additionalVisitService.performedByUserId = additionalService.assignedUserId;
            }

            visitData.visitServices!.push(additionalVisitService);
          }
        }
      }
    }

    return await this.findOne(savedVisit.id);
  }

  async findAll(params: VisitQueryParams = {}): Promise<PaginatedResponse<VisitResponseDto>> {
    const page = params.page || 1;
    const limit = params.limit || 10;
    const skip = (page - 1) * limit;

    const filters = {
      skip,
      limit,
      isActive: true,
      ...(params.search && { search: params.search }),
      ...(params.status && { status: params.status as VisitStatus }),
      ...(params.patientId && { patientId: params.patientId }),
      ...(params.priority && { priority: params.priority as Priority }),
      ...(params.startDate && { scheduledDateFrom: new Date(params.startDate) }),
      ...(params.endDate && { scheduledDateTo: new Date(params.endDate) }),
    };

    const [visits, total] = await this.visitRepository.findVisitsWithFilters(filters);

    const items = visits.map((visit) => this.mapToResponseDto(visit));

    return {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string): Promise<VisitResponseDto> {
    const visit = await this.visitRepository.findByIdWithRelations(id);

    if (!visit) {
      throw new NotFoundException(`Visit with ID ${id} not found`);
    }

    return this.mapToResponseDto(visit);
  }

  async update(id: string, updateVisitDto: UpdateVisitDto): Promise<VisitResponseDto> {
    const visit = await this.visitRepository.findById(id);

    if (!visit) {
      throw new NotFoundException(`Visit with ID ${id} not found`);
    }

    const updateData: Partial<Visit> = {};

    // Handle status updates
    if (updateVisitDto.status) {
      updateData.status = this.mapDtoStatusToEntity(updateVisitDto.status);
    }

    // Handle other updates
    if (updateVisitDto.scheduledAt) {
      updateData.scheduledAt = new Date(updateVisitDto.scheduledAt);
    }

    if (updateVisitDto.priority) {
      updateData.priority = this.mapDtoPriorityToEntity(updateVisitDto.priority);
    }

    if (updateVisitDto.notes !== undefined) {
      updateData.notes = updateVisitDto.notes;
    }

    if (updateVisitDto.reason !== undefined) {
      updateData.reasonForVisit = updateVisitDto.reason;
    }

    if (updateVisitDto.chiefComplaint !== undefined) {
      updateData.chiefComplaint = updateVisitDto.chiefComplaint;
    }

    await this.visitRepository.update(id, updateData);
    return await this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const visit = await this.visitRepository.findById(id);

    if (!visit) {
      throw new NotFoundException(`Visit with ID ${id} not found`);
    }

    // Soft delete the visit
    await this.visitRepository.deactivateVisit(id);

    // Soft delete all associated queue entries
    await this.queueRepository.softDeleteByVisitId(id);
  }

  async confirm(id: string): Promise<VisitResponseDto> {
    const visit = await this.visitRepository.findById(id);

    if (!visit) {
      throw new NotFoundException(`Visit with ID ${id} not found`);
    }

    await this.visitRepository.updateVisitStatus(id, VisitStatus.CONFIRMED);
    return await this.findOne(id);
  }

  async complete(id: string): Promise<VisitResponseDto> {
    const visit = await this.visitRepository.findById(id);

    if (!visit) {
      throw new NotFoundException(`Visit with ID ${id} not found`);
    }

    await this.visitRepository.updateVisitStatus(id, VisitStatus.COMPLETED);
    return await this.findOne(id);
  }

  async convertToVisit(id: string, _convertedByUserId?: string): Promise<VisitResponseDto> {
    const visit = await this.visitRepository.findById(id);

    if (!visit) {
      throw new NotFoundException(`Visit with ID ${id} not found`);
    }

    await this.visitRepository.update(id, { visitType: VisitType.VISIT });
    return await this.findOne(id);
  }

  async createWalkInVisit(
    createVisitDto: Omit<CreateVisitDto, 'scheduledAt'> & {
      assignedUserId: string;
      chiefComplaint: string;
      serviceIds?: string[];
    },
    createdByUserId: string,
  ): Promise<VisitResponseDto> {
    // Verify assigned user exists
    const assignedUser = await this.userRepository.findById(createVisitDto.assignedUserId);
    if (!assignedUser) {
      throw new NotFoundException('Assigned user not found');
    }

    // Create the DTO with current time as scheduled time
    const walkInDto: CreateVisitDto = {
      ...createVisitDto,
      scheduledAt: new Date().toISOString(),
    };

    const visit = await this.create(walkInDto, createdByUserId);

    // Update the visit to be a walk-in type with confirmed status
    const checkInTime = new Date();
    await this.visitRepository.update(visit.id, {
      visitType: VisitType.WALK_IN,
      status: VisitStatus.CONFIRMED,
      checkInTime: checkInTime,
      actualStartTime: checkInTime, // Set actualStartTime same as checkInTime
    });

    // Automatically create queue entry for the assigned user
    try {
      // Determine queue type from user type
      const queueType = this.determineQueueTypeFromUserType(assignedUser.userType);

      const queueData = {
        patientId: createVisitDto.patientId,
        visitId: visit.id,
        queueType,
        assignedUserId: createVisitDto.assignedUserId,
        priority: this.mapDtoPriorityToQueuePriority(createVisitDto.priority),
        notes: `Walk-in visit: ${createVisitDto.chiefComplaint}`,
      };

      await this.queueService.create(queueData);
    } catch {
      // Error handled but don't fail the visit creation
    }

    return await this.findOne(visit.id);
  }

  async findVisitsByType(
    visitType: VisitType,
    params: VisitQueryParams = {},
  ): Promise<PaginatedResponse<VisitResponseDto>> {
    const page = params.page || 1;
    const limit = params.limit || 10;
    const skip = (page - 1) * limit;

    const filters = {
      skip,
      limit,
      isActive: true,
      ...(params.search && { search: params.search }),
      ...(params.status && { status: params.status as VisitStatus }),
      ...(params.patientId && { patientId: params.patientId }),
      ...(params.priority && { priority: params.priority as Priority }),
      ...(params.startDate && { scheduledDateFrom: new Date(params.startDate) }),
      ...(params.endDate && { scheduledDateTo: new Date(params.endDate) }),
    };

    // Note: We would need to add visitType filter to the repository
    // For now, we'll use the existing filter method and filter by type in memory
    const [visits] = await this.visitRepository.findVisitsWithFilters(filters);

    // Filter by visit type
    const filteredVisits = visits.filter((visit) => visit.visitType === visitType);
    const filteredTotal = filteredVisits.length;

    const items = filteredVisits.map((visit) => this.mapToResponseDto(visit));

    return {
      items,
      pagination: {
        page,
        limit,
        total: filteredTotal,
        totalPages: Math.ceil(filteredTotal / limit),
      },
    };
  }

  async getPatientVisitHistory(
    patientId: string,
    params: VisitQueryParams = {},
  ): Promise<PaginatedResponse<VisitResponseDto>> {
    const page = params.page || 1;
    const limit = params.limit || 10;
    const skip = (page - 1) * limit;

    const filters = {
      skip,
      limit,
      isActive: true,
      patientId,
      ...(params.search && { search: params.search }),
      ...(params.status && { status: params.status as VisitStatus }),
      ...(params.priority && { priority: params.priority as Priority }),
      ...(params.startDate && { scheduledDateFrom: new Date(params.startDate) }),
      ...(params.endDate && { scheduledDateTo: new Date(params.endDate) }),
    };

    const [visits, total] = await this.visitRepository.findVisitsWithFilters(filters);

    const items = visits.map((visit) => this.mapToResponseDto(visit));

    return {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  private mapToResponseDto(visit: Visit): VisitResponseDto {
    return VisitResponseDto.fromEntity(visit as unknown as Record<string, unknown>);
  }
}
