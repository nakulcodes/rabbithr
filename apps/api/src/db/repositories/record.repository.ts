import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MedicalRecord, RecordStatus, Priority } from '../entities/record.entity';
import { BaseRepository } from './base.repository';

export interface RecordFilters {
  skip: number;
  limit: number;
  search?: string;
  isActive?: boolean;
  status?: RecordStatus;
  priority?: Priority;
  patientId?: string;
  visitId?: string;
  templateId?: string;
  attendingPhysicianId?: string;
  createdByUserId?: string;
  createdDateFrom?: Date;
  createdDateTo?: Date;
}

@Injectable()
export class RecordRepository extends BaseRepository<MedicalRecord> {
  constructor(
    @InjectRepository(MedicalRecord)
    private readonly recordRepository: Repository<MedicalRecord>,
  ) {
    super(recordRepository);
  }

  async findByRecordNumber(recordNumber: string): Promise<MedicalRecord | null> {
    return this.recordRepository.findOne({
      where: { recordNumber },
      relations: {
        patient: true,
        visit: true,
        template: true,
        attendingPhysician: true,
        createdByUser: true,
      },
    });
  }

  async findActiveRecords(): Promise<MedicalRecord[]> {
    return this.recordRepository.find({
      where: { isActive: true },
      relations: {
        patient: true,
        visit: true,
        template: true,
        attendingPhysician: true,
        createdByUser: true,
      },
      order: { createdAt: 'DESC' },
    });
  }

  async findAndCountActiveRecords(skip: number, take: number): Promise<[MedicalRecord[], number]> {
    return this.recordRepository.findAndCount({
      where: { isActive: true },
      relations: {
        patient: true,
        visit: true,
        template: true,
        attendingPhysician: true,
        createdByUser: true,
      },
      skip,
      take,
      order: { createdAt: 'DESC' },
    });
  }

  async findByIdWithRelations(id: string): Promise<MedicalRecord | null> {
    return this.recordRepository.findOne({
      where: { id },
      relations: {
        patient: true,
        visit: true,
        template: true,
        attendingPhysician: true,
        createdByUser: true,
      },
    });
  }

  async findByPatient(patientId: string): Promise<MedicalRecord[]> {
    return this.recordRepository.find({
      where: { patientId, isActive: true },
      relations: {
        patient: true,
        visit: true,
        template: true,
        attendingPhysician: true,
        createdByUser: true,
      },
      order: { createdAt: 'DESC' },
    });
  }

  async findByVisit(visitId: string): Promise<MedicalRecord[]> {
    return this.recordRepository.find({
      where: { visitId, isActive: true },
      relations: {
        patient: true,
        visit: true,
        template: true,
        attendingPhysician: true,
        createdByUser: true,
      },
      order: { createdAt: 'ASC' },
    });
  }

  async findByTemplate(templateId: string): Promise<MedicalRecord[]> {
    return this.recordRepository.find({
      where: { templateId, isActive: true },
      relations: {
        patient: true,
        visit: true,
        template: true,
        attendingPhysician: true,
        createdByUser: true,
      },
      order: { createdAt: 'DESC' },
    });
  }

  async findByAttendingPhysician(attendingPhysicianId: string): Promise<MedicalRecord[]> {
    return this.recordRepository.find({
      where: { attendingPhysicianId, isActive: true },
      relations: {
        patient: true,
        visit: true,
        template: true,
        attendingPhysician: true,
        createdByUser: true,
      },
      order: { createdAt: 'DESC' },
    });
  }

  async findByStatus(status: RecordStatus): Promise<MedicalRecord[]> {
    return this.recordRepository.find({
      where: { status, isActive: true },
      relations: {
        patient: true,
        visit: true,
        template: true,
        attendingPhysician: true,
        createdByUser: true,
      },
      order: { createdAt: 'DESC' },
    });
  }

  async findRecordsWithFilters(filters: RecordFilters): Promise<[MedicalRecord[], number]> {
    const {
      skip,
      limit,
      search,
      isActive,
      status,
      priority,
      patientId,
      visitId,
      templateId,
      attendingPhysicianId,
      createdByUserId,
      createdDateFrom,
      createdDateTo,
    } = filters;

    const queryBuilder = this.recordRepository
      .createQueryBuilder('record')
      .leftJoinAndSelect('record.patient', 'patient')
      .leftJoinAndSelect('record.visit', 'visit')
      .leftJoinAndSelect('record.template', 'template')
      .leftJoinAndSelect('record.attendingPhysician', 'attendingPhysician')
      .leftJoinAndSelect('record.createdByUser', 'createdByUser');

    if (search) {
      queryBuilder.andWhere(
        '(record.recordNumber ILIKE :search OR record.title ILIKE :search OR record.description ILIKE :search OR patient.firstName ILIKE :search OR patient.lastName ILIKE :search OR patient.patientId ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (isActive !== undefined) {
      queryBuilder.andWhere('record.isActive = :isActive', { isActive });
    }

    if (status) {
      queryBuilder.andWhere('record.status = :status', { status });
    }

    if (priority) {
      queryBuilder.andWhere('record.priority = :priority', { priority });
    }

    if (patientId) {
      queryBuilder.andWhere('record.patientId = :patientId', { patientId });
    }

    if (visitId) {
      queryBuilder.andWhere('record.visitId = :visitId', { visitId });
    }

    if (templateId) {
      queryBuilder.andWhere('record.templateId = :templateId', { templateId });
    }

    if (attendingPhysicianId) {
      queryBuilder.andWhere('record.attendingPhysicianId = :attendingPhysicianId', {
        attendingPhysicianId,
      });
    }

    if (createdByUserId) {
      queryBuilder.andWhere('record.createdByUserId = :createdByUserId', { createdByUserId });
    }

    if (createdDateFrom) {
      queryBuilder.andWhere('record.createdAt >= :createdDateFrom', { createdDateFrom });
    }

    if (createdDateTo) {
      queryBuilder.andWhere('record.createdAt <= :createdDateTo', { createdDateTo });
    }

    queryBuilder.orderBy('record.createdAt', 'DESC').skip(skip).take(limit);

    return queryBuilder.getManyAndCount();
  }

  async updateRecordStatus(id: string, status: RecordStatus): Promise<void> {
    await this.recordRepository.update(id, { status });
  }

  async deactivateRecord(id: string): Promise<void> {
    await this.recordRepository.update(id, {
      isActive: false,
    });
  }

  async generateRecordNumber(): Promise<string> {
    const count = await this.recordRepository.count();
    const paddedCount = (count + 1).toString().padStart(6, '0');
    return `REC${paddedCount}`;
  }
}
