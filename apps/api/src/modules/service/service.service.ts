import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { ServiceRepository } from '../../db/repositories/service.repository';
import {
  Service,
  ServiceCategory as EntityServiceCategory,
} from '../../db/entities/service.entity';
import { CreateServiceDto, UpdateServiceDto, ServiceResponseDto } from '@template/shared';

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ServiceQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  isActive?: boolean;
  assignedUserId?: string;
}

@Injectable()
export class ServiceService {
  constructor(private readonly serviceRepository: ServiceRepository) {}

  private mapDtoToEntity(dto: CreateServiceDto | UpdateServiceDto): Partial<Service> {
    const result: Partial<Service> = {};

    // Handle fields that should be explicitly set if provided
    if ('code' in dto && dto.code !== undefined) result.serviceCode = dto.code;
    if (dto.name !== undefined) result.serviceName = dto.name;
    if (dto.description !== undefined) result.description = dto.description;
    if (dto.category !== undefined) result.category = dto.category as EntityServiceCategory;
    if (dto.price !== undefined) result.price = dto.price;
    if (dto.duration !== undefined) result.duration = dto.duration;
    if (dto.requiresAppointment !== undefined) result.requiresAppointment = dto.requiresAppointment;
    if ('assignedUserId' in dto && dto.assignedUserId !== undefined)
      result.assignedUserId = dto.assignedUserId;
    if ('isActive' in dto && dto.isActive !== undefined) result.isActive = dto.isActive;

    return result;
  }

  async create(createServiceDto: CreateServiceDto): Promise<ServiceResponseDto> {
    // Check if service code already exists
    const existingService = await this.serviceRepository.findByServiceCode(createServiceDto.code);

    if (existingService) {
      throw new ConflictException('A service with this code already exists');
    }

    const serviceData = this.mapDtoToEntity(createServiceDto);

    // Set defaults for create operation
    serviceData.isActive = serviceData.isActive ?? true;
    serviceData.requiresAppointment = serviceData.requiresAppointment ?? false;

    const savedService = await this.serviceRepository.create(serviceData);
    return ServiceResponseDto.fromEntity(savedService as unknown as Record<string, unknown>);
  }

  async findAll(
    params: ServiceQueryParams = {},
    hasReadPermission: boolean = false,
  ): Promise<PaginatedResponse<ServiceResponseDto>> {
    const { page = 1, limit = 20, search, category, isActive, assignedUserId } = params;
    const skip = (page - 1) * limit;

    const filters = {
      skip,
      limit,
      ...(search && { search }),
      ...(isActive !== undefined && { isActive }),
      ...(category && { category: category as EntityServiceCategory }),
      ...(assignedUserId && { assignedUserId }),
    };

    const [services, total] = await this.serviceRepository.findServicesWithFilters(filters);

    const items = services.map((service) => {
      const fullData = ServiceResponseDto.fromEntity(service as unknown as Record<string, unknown>);

      // If user only has search permission, return limited fields
      if (!hasReadPermission) {
        return {
          id: fullData.id,
          code: fullData.code,
          name: fullData.name,
          category: fullData.category,
          price: fullData.price,
          duration: fullData.duration,
          isActive: fullData.isActive,
        };
      }

      // Return full service data for read permission
      return fullData;
    });

    const totalPages = Math.ceil(total / limit);

    return {
      items: items as ServiceResponseDto[], // Limited data is a subset of full DTO
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  async findOne(id: string): Promise<ServiceResponseDto> {
    const service = await this.serviceRepository.findByIdWithRelations(id);

    if (!service) {
      throw new NotFoundException(`Service with ID ${id} not found`);
    }

    return ServiceResponseDto.fromEntity(service as unknown as Record<string, unknown>);
  }

  async update(id: string, updateServiceDto: UpdateServiceDto): Promise<ServiceResponseDto> {
    const service = await this.serviceRepository.findById(id);

    if (!service) {
      throw new NotFoundException(`Service with ID ${id} not found`);
    }

    // Check if service code is being changed and if it conflicts
    if (updateServiceDto.code && updateServiceDto.code !== service.serviceCode) {
      const existingService = await this.serviceRepository.findByServiceCode(updateServiceDto.code);

      if (existingService && existingService.id !== id) {
        throw new ConflictException('A service with this code already exists');
      }
    }

    const updateData = this.mapDtoToEntity(updateServiceDto);
    const savedService = await this.serviceRepository.update(id, updateData);
    return ServiceResponseDto.fromEntity(savedService! as unknown as Record<string, unknown>);
  }

  async remove(id: string): Promise<void> {
    const service = await this.serviceRepository.findById(id);

    if (!service) {
      throw new NotFoundException(`Service with ID ${id} not found`);
    }

    await this.serviceRepository.delete(id);
  }

  async activate(id: string): Promise<ServiceResponseDto> {
    const service = await this.serviceRepository.findById(id);

    if (!service) {
      throw new NotFoundException(`Service with ID ${id} not found`);
    }

    const savedService = await this.serviceRepository.update(id, { isActive: true });
    return ServiceResponseDto.fromEntity(savedService! as unknown as Record<string, unknown>);
  }

  async deactivate(id: string): Promise<ServiceResponseDto> {
    const service = await this.serviceRepository.findById(id);

    if (!service) {
      throw new NotFoundException(`Service with ID ${id} not found`);
    }

    await this.serviceRepository.deactivateService(id);
    const updatedService = await this.serviceRepository.findById(id);
    return ServiceResponseDto.fromEntity(updatedService! as unknown as Record<string, unknown>);
  }
}
