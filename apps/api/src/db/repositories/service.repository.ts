import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Service, ServiceCategory } from '../entities/service.entity';
import { BaseRepository } from './base.repository';

export interface ServiceFilters {
  skip: number;
  limit: number;
  search?: string;
  isActive?: boolean;
  category?: ServiceCategory;
  assignedUserId?: string;
  requiresAppointment?: boolean;
}

@Injectable()
export class ServiceRepository extends BaseRepository<Service> {
  constructor(
    @InjectRepository(Service)
    private readonly serviceRepository: Repository<Service>,
  ) {
    super(serviceRepository);
  }

  async findByServiceCode(serviceCode: string): Promise<Service | null> {
    return this.serviceRepository.findOne({
      where: { serviceCode },
      relations: { assignedUser: true },
    });
  }

  async findByServiceName(serviceName: string): Promise<Service | null> {
    return this.serviceRepository.findOne({
      where: { serviceName },
      relations: { assignedUser: true },
    });
  }

  async findActiveServices(): Promise<Service[]> {
    return this.serviceRepository.find({
      where: { isActive: true },
      relations: { assignedUser: true },
      order: { serviceName: 'ASC' },
    });
  }

  async findAndCountActiveServices(skip: number, take: number): Promise<[Service[], number]> {
    return this.serviceRepository.findAndCount({
      where: { isActive: true },
      relations: { assignedUser: true },
      skip,
      take,
      order: { serviceName: 'ASC' },
    });
  }

  async findByIdWithRelations(id: string): Promise<Service | null> {
    return this.serviceRepository.findOne({
      where: { id },
      relations: { assignedUser: true },
    });
  }

  async findByCategory(category: ServiceCategory): Promise<Service[]> {
    return this.serviceRepository.find({
      where: { category, isActive: true },
      relations: { assignedUser: true },
      order: { serviceName: 'ASC' },
    });
  }

  async findByAssignedUser(assignedUserId: string): Promise<Service[]> {
    return this.serviceRepository.find({
      where: { assignedUserId, isActive: true },
      relations: { assignedUser: true },
      order: { serviceName: 'ASC' },
    });
  }

  async findServicesWithFilters(filters: ServiceFilters): Promise<[Service[], number]> {
    const { skip, limit, search, isActive, category, assignedUserId, requiresAppointment } =
      filters;

    const queryBuilder = this.serviceRepository
      .createQueryBuilder('service')
      .leftJoinAndSelect('service.assignedUser', 'assignedUser');

    if (search) {
      queryBuilder.andWhere(
        '(service.serviceCode ILIKE :search OR service.serviceName ILIKE :search OR service.description ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (isActive !== undefined) {
      queryBuilder.andWhere('service.isActive = :isActive', { isActive });
    }

    if (category) {
      queryBuilder.andWhere('service.category = :category', { category });
    }

    if (assignedUserId) {
      queryBuilder.andWhere('service.assignedUserId = :assignedUserId', { assignedUserId });
    }

    if (requiresAppointment !== undefined) {
      queryBuilder.andWhere('service.requiresAppointment = :requiresAppointment', {
        requiresAppointment,
      });
    }

    queryBuilder.orderBy('service.serviceName', 'ASC').skip(skip).take(limit);

    return queryBuilder.getManyAndCount();
  }

  async deactivateService(id: string): Promise<void> {
    await this.serviceRepository.update(id, {
      isActive: false,
    });
  }

  async generateServiceCode(): Promise<string> {
    const count = await this.serviceRepository.count();
    const paddedCount = (count + 1).toString().padStart(3, '0');
    return `SRV${paddedCount}`;
  }
}
