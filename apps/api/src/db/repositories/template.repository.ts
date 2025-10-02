import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Template, TemplateType, TemplateStatus } from '../entities/template.entity';
import { BaseRepository } from './base.repository';

export interface TemplateFilters {
  skip: number;
  limit: number;
  search?: string;
  isActive?: boolean;
  templateType?: TemplateType;
  status?: TemplateStatus;
  createdByUserId?: string;
}

@Injectable()
export class TemplateRepository extends BaseRepository<Template> {
  constructor(
    @InjectRepository(Template)
    private readonly templateRepository: Repository<Template>,
  ) {
    super(templateRepository);
  }

  async findByName(name: string): Promise<Template | null> {
    return this.templateRepository.findOne({
      where: { name },
      relations: { createdByUser: true },
    });
  }

  async findActiveTemplates(): Promise<Template[]> {
    return this.templateRepository.find({
      where: { isActive: true, status: TemplateStatus.ACTIVE },
      relations: { createdByUser: true },
      order: { name: 'ASC' },
    });
  }

  async findAndCountActiveTemplates(skip: number, take: number): Promise<[Template[], number]> {
    return this.templateRepository.findAndCount({
      where: { isActive: true, status: TemplateStatus.ACTIVE },
      relations: { createdByUser: true },
      skip,
      take,
      order: { name: 'ASC' },
    });
  }

  async findByIdWithRelations(id: string): Promise<Template | null> {
    return this.templateRepository.findOne({
      where: { id },
      relations: { createdByUser: true },
    });
  }

  async findByType(templateType: TemplateType): Promise<Template[]> {
    return this.templateRepository.find({
      where: { templateType, isActive: true, status: TemplateStatus.ACTIVE },
      relations: { createdByUser: true },
      order: { name: 'ASC' },
    });
  }

  async findByCreatedBy(createdByUserId: string): Promise<Template[]> {
    return this.templateRepository.find({
      where: { createdByUserId, isActive: true },
      relations: { createdByUser: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findTemplatesWithFilters(filters: TemplateFilters): Promise<[Template[], number]> {
    const { skip, limit, search, isActive, templateType, status, createdByUserId } = filters;

    const queryBuilder = this.templateRepository
      .createQueryBuilder('template')
      .leftJoinAndSelect('template.createdByUser', 'createdByUser');

    if (search) {
      queryBuilder.andWhere(
        '(template.name ILIKE :search OR template.title ILIKE :search OR template.description ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (isActive !== undefined) {
      queryBuilder.andWhere('template.isActive = :isActive', { isActive });
    }

    if (templateType) {
      queryBuilder.andWhere('template.templateType = :templateType', { templateType });
    }

    if (status) {
      queryBuilder.andWhere('template.status = :status', { status });
    }

    if (createdByUserId) {
      queryBuilder.andWhere('template.createdByUserId = :createdByUserId', { createdByUserId });
    }

    queryBuilder.orderBy('template.name', 'ASC').skip(skip).take(limit);

    return queryBuilder.getManyAndCount();
  }

  async deactivateTemplate(id: string): Promise<void> {
    await this.templateRepository.update(id, {
      isActive: false,
      status: TemplateStatus.INACTIVE,
    });
  }

  async activateTemplate(id: string): Promise<void> {
    await this.templateRepository.update(id, {
      isActive: true,
      status: TemplateStatus.ACTIVE,
    });
  }
}
