import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Patient, Gender, BloodGroup, MaritalStatus } from '../entities/patient.entity';
import { BaseRepository } from './base.repository';

export interface PatientFilters {
  skip: number;
  limit: number;
  search?: string;
  isActive?: boolean;
  gender?: Gender;
  bloodGroup?: BloodGroup;
  maritalStatus?: MaritalStatus;
  city?: string;
  state?: string;
}

export interface PatientSearchFilters {
  searchTerm: string;
  limit: number;
  offset: number;
  excludeId?: string;
  isActive?: boolean;
}

@Injectable()
export class PatientRepository extends BaseRepository<Patient> {
  constructor(
    @InjectRepository(Patient)
    private readonly patientRepository: Repository<Patient>,
  ) {
    super(patientRepository);
  }

  async findByPatientId(patientId: string): Promise<Patient | null> {
    return this.patientRepository.findOne({
      where: { patientId },
    });
  }

  async findByEmail(email: string): Promise<Patient | null> {
    return this.patientRepository.findOne({
      where: { email },
    });
  }

  async findByPhoneNumber(phoneNumber: string): Promise<Patient | null> {
    return this.patientRepository.findOne({
      where: { phoneNumber },
    });
  }

  async findActivePatients(): Promise<Patient[]> {
    return this.patientRepository.find({
      where: { isActive: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findAndCountActivePatients(skip: number, take: number): Promise<[Patient[], number]> {
    return this.patientRepository.findAndCount({
      where: { isActive: true },
      skip,
      take,
      order: { createdAt: 'DESC' },
    });
  }

  async findByIdWithRelations(id: string): Promise<Patient | null> {
    return this.patientRepository.findOne({
      where: { id },
      relations: { visits: true, medicalRecords: true },
    });
  }

  async findPatientsWithFilters(filters: PatientFilters): Promise<[Patient[], number]> {
    const { skip, limit, search, isActive, gender, bloodGroup, maritalStatus, city, state } =
      filters;

    const queryBuilder = this.patientRepository.createQueryBuilder('patient');

    if (search) {
      queryBuilder.andWhere(
        '(patient.firstName ILIKE :search OR patient.lastName ILIKE :search OR patient.patientId ILIKE :search OR patient.email ILIKE :search OR patient.phoneNumber ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (isActive !== undefined) {
      queryBuilder.andWhere('patient.isActive = :isActive', { isActive });
    }

    if (gender) {
      queryBuilder.andWhere('patient.gender = :gender', { gender });
    }

    if (bloodGroup) {
      queryBuilder.andWhere('patient.bloodGroup = :bloodGroup', { bloodGroup });
    }

    if (maritalStatus) {
      queryBuilder.andWhere('patient.maritalStatus = :maritalStatus', { maritalStatus });
    }

    if (city) {
      queryBuilder.andWhere('patient.city ILIKE :city', { city: `%${city}%` });
    }

    if (state) {
      queryBuilder.andWhere('patient.state ILIKE :state', { state: `%${state}%` });
    }

    queryBuilder.orderBy('patient.createdAt', 'DESC').skip(skip).take(limit);

    return queryBuilder.getManyAndCount();
  }

  async deactivatePatient(id: string): Promise<void> {
    await this.patientRepository.update(id, {
      isActive: false,
    });
  }

  async generatePatientId(): Promise<string> {
    const count = await this.patientRepository.count();
    const paddedCount = (count + 1).toString().padStart(6, '0');
    return `PAT${paddedCount}`;
  }

  async searchPatients(filters: PatientSearchFilters): Promise<Patient[]> {
    const { searchTerm, limit, offset, excludeId, isActive } = filters;

    const queryBuilder = this.patientRepository.createQueryBuilder('patient');

    queryBuilder.where(
      '(patient.firstName ILIKE :search OR patient.lastName ILIKE :search OR patient.patientId ILIKE :search OR patient.phoneNumber ILIKE :search)',
      { search: `%${searchTerm}%` },
    );

    if (excludeId) {
      queryBuilder.andWhere('patient.id != :excludeId', { excludeId });
    }

    if (isActive !== undefined) {
      queryBuilder.andWhere('patient.isActive = :isActive', { isActive });
    }

    queryBuilder
      .orderBy('patient.firstName', 'ASC')
      .addOrderBy('patient.lastName', 'ASC')
      .skip(offset)
      .take(limit);

    return queryBuilder.getMany();
  }

  async countSearchResults(
    filters: Omit<PatientSearchFilters, 'limit' | 'offset'>,
  ): Promise<number> {
    const { searchTerm, excludeId, isActive } = filters;

    const queryBuilder = this.patientRepository.createQueryBuilder('patient');

    queryBuilder.where(
      '(patient.firstName ILIKE :search OR patient.lastName ILIKE :search OR patient.patientId ILIKE :search OR patient.phoneNumber ILIKE :search)',
      { search: `%${searchTerm}%` },
    );

    if (excludeId) {
      queryBuilder.andWhere('patient.id != :excludeId', { excludeId });
    }

    if (isActive !== undefined) {
      queryBuilder.andWhere('patient.isActive = :isActive', { isActive });
    }

    return queryBuilder.getCount();
  }
}
