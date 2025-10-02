import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Visit, VisitStatus, VisitType, Priority } from '../entities/visit.entity';
import { BaseRepository } from './base.repository';

export interface VisitFilters {
  skip: number;
  limit: number;
  search?: string;
  isActive?: boolean;
  status?: VisitStatus;
  visitType?: VisitType;
  priority?: Priority;
  patientId?: string;
  createdByUserId?: string;
  scheduledDateFrom?: Date;
  scheduledDateTo?: Date;
}

interface VisitStatusUpdate {
  status: VisitStatus;
  checkInTime?: Date;
  actualStartTime?: Date;
  actualEndTime?: Date;
}

@Injectable()
export class VisitRepository extends BaseRepository<Visit> {
  constructor(
    @InjectRepository(Visit)
    private readonly visitRepository: Repository<Visit>,
  ) {
    super(visitRepository);
  }

  async findByVisitNumber(visitNumber: string): Promise<Visit | null> {
    return this.visitRepository.findOne({
      where: { visitNumber },
      relations: {
        patient: true,
        createdByUser: true,
        visitServices: { service: true, performedByUser: true },
        medicalRecords: true,
      },
    });
  }

  async findActiveVisits(): Promise<Visit[]> {
    return this.visitRepository.find({
      where: { isActive: true },
      relations: {
        patient: true,
        createdByUser: true,
        visitServices: { service: true, performedByUser: true },
        medicalRecords: true,
      },
      order: { scheduledAt: 'DESC' },
    });
  }

  async findAndCountActiveVisits(skip: number, take: number): Promise<[Visit[], number]> {
    return this.visitRepository.findAndCount({
      where: { isActive: true },
      relations: {
        patient: true,
        createdByUser: true,
        visitServices: { service: true, performedByUser: true },
        medicalRecords: true,
      },
      skip,
      take,
      order: { scheduledAt: 'DESC' },
    });
  }

  async findByIdWithRelations(id: string): Promise<Visit | null> {
    return this.visitRepository.findOne({
      where: { id },
      relations: {
        patient: true,
        createdByUser: true,
        visitServices: { service: true, performedByUser: true },
        medicalRecords: true,
      },
    });
  }

  async findByPatient(patientId: string): Promise<Visit[]> {
    return this.visitRepository.find({
      where: { patientId, isActive: true },
      relations: {
        patient: true,
        createdByUser: true,
        visitServices: { service: true, performedByUser: true },
        medicalRecords: true,
      },
      order: { scheduledAt: 'DESC' },
    });
  }

  async findByStatus(status: VisitStatus): Promise<Visit[]> {
    return this.visitRepository.find({
      where: { status, isActive: true },
      relations: {
        patient: true,
        createdByUser: true,
        visitServices: { service: true, performedByUser: true },
        medicalRecords: true,
      },
      order: { scheduledAt: 'ASC' },
    });
  }

  async findByScheduledDate(date: Date): Promise<Visit[]> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return this.visitRepository.find({
      where: {
        scheduledAt: Between(startOfDay, endOfDay),
        isActive: true,
      },
      relations: {
        patient: true,
        createdByUser: true,
        visitServices: { service: true, performedByUser: true },
        medicalRecords: true,
      },
      order: { scheduledAt: 'ASC' },
    });
  }

  async findVisitsWithFilters(filters: VisitFilters): Promise<[Visit[], number]> {
    const {
      skip,
      limit,
      search,
      isActive,
      status,
      visitType,
      priority,
      patientId,
      createdByUserId,
      scheduledDateFrom,
      scheduledDateTo,
    } = filters;

    const queryBuilder = this.visitRepository
      .createQueryBuilder('visit')
      .leftJoinAndSelect('visit.patient', 'patient')
      .leftJoinAndSelect('visit.createdByUser', 'createdByUser')
      .leftJoinAndSelect('visit.visitServices', 'visitServices')
      .leftJoinAndSelect('visitServices.service', 'service')
      .leftJoinAndSelect('visitServices.performedByUser', 'performedByUser')
      .leftJoinAndSelect('visit.medicalRecords', 'medicalRecords');

    if (search) {
      queryBuilder.andWhere(
        '(visit.visitNumber ILIKE :search OR visit.chiefComplaint ILIKE :search OR patient.firstName ILIKE :search OR patient.lastName ILIKE :search OR patient.patientId ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (isActive !== undefined) {
      queryBuilder.andWhere('visit.isActive = :isActive', { isActive });
    }

    if (status) {
      queryBuilder.andWhere('visit.status = :status', { status });
    }

    if (visitType) {
      queryBuilder.andWhere('visit.visitType = :visitType', { visitType });
    }

    if (priority) {
      queryBuilder.andWhere('visit.priority = :priority', { priority });
    }

    if (patientId) {
      queryBuilder.andWhere('visit.patientId = :patientId', { patientId });
    }

    if (createdByUserId) {
      queryBuilder.andWhere('visit.createdByUserId = :createdByUserId', { createdByUserId });
    }

    if (scheduledDateFrom) {
      queryBuilder.andWhere('visit.scheduledAt >= :scheduledDateFrom', { scheduledDateFrom });
    }

    if (scheduledDateTo) {
      queryBuilder.andWhere('visit.scheduledAt <= :scheduledDateTo', { scheduledDateTo });
    }

    queryBuilder.orderBy('visit.scheduledAt', 'DESC').skip(skip).take(limit);

    return queryBuilder.getManyAndCount();
  }

  async updateVisitStatus(id: string, status: VisitStatus): Promise<void> {
    const updateData: VisitStatusUpdate = { status };

    if (status === VisitStatus.CHECKED_IN) {
      updateData.checkInTime = new Date();
    } else if (status === VisitStatus.IN_PROGRESS) {
      updateData.actualStartTime = new Date();
    } else if (status === VisitStatus.COMPLETED) {
      updateData.actualEndTime = new Date();
    }

    await this.visitRepository.update(id, updateData);
  }

  async deactivateVisit(id: string): Promise<void> {
    await this.visitRepository.update(id, {
      isActive: false,
    });
  }

  async generateVisitNumber(): Promise<string> {
    const count = await this.visitRepository.count();
    const paddedCount = (count + 1).toString().padStart(6, '0');
    return `VIS${paddedCount}`;
  }
}
