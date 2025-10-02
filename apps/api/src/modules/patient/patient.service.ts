import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PatientRepository } from '../../db/repositories/patient.repository';
import { ReferralTrackingRepository } from '../../db/repositories/referral-tracking.repository';
import {
  CreatePatientDto,
  UpdatePatientDto,
  PatientResponseDto,
  PatientSearchQueryDto,
  PatientSearchResultDto,
  Gender,
} from '@template/shared';
import { REFERRAL_CONSTANTS } from '../../common/constants/referral.constants';

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface PatientQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
  gender?: string;
  q?: string;
  excludeId?: string;
}

@Injectable()
export class PatientService {
  constructor(
    private readonly patientRepository: PatientRepository,
    private readonly referralTrackingRepository: ReferralTrackingRepository,
  ) {}

  // Remove the generatePatientId method as it's now handled by the repository

  async create(createPatientDto: CreatePatientDto): Promise<PatientResponseDto> {
    // Check if phone number already exists
    const existingPatient = await this.patientRepository.findByPhoneNumber(
      createPatientDto.phoneNumber,
    );

    if (existingPatient) {
      throw new ConflictException('A patient with this phone number already exists');
    }

    // Validate referrer if provided
    if (createPatientDto.referredBy) {
      await this.validateReferrer(createPatientDto.referredBy);
    }

    // Generate unique patient ID
    const patientId = await this.patientRepository.generatePatientId();

    const patientData = {
      ...createPatientDto,
      patientId,
      dateOfBirth: new Date(createPatientDto.dateOfBirth),
      referralPoints: 0,
      totalReferrals: 0,
    };

    const savedPatient = await this.patientRepository.create(patientData);

    // Handle referral if provided
    if (createPatientDto.referredBy) {
      await this.processReferral(createPatientDto.referredBy, savedPatient.id);
    }

    return PatientResponseDto.fromEntity(savedPatient as unknown as Record<string, unknown>);
  }

  async findAll(
    params: PatientQueryParams = {},
    hasReadPermission: boolean = false,
  ): Promise<PaginatedResponse<PatientResponseDto>> {
    const { page = 1, limit = 20, search, isActive, gender } = params;
    const skip = (page - 1) * limit;

    const filters = {
      skip,
      limit,
      ...(search && { search }),
      ...(isActive !== undefined && { isActive }),
      ...(gender && { gender: gender as Gender }),
    };

    const [patients, total] = await this.patientRepository.findPatientsWithFilters(filters);

    const items = patients.map((patient) => {
      const fullData = PatientResponseDto.fromEntity(patient as unknown as Record<string, unknown>);

      // If user only has search permission, return limited fields
      if (!hasReadPermission) {
        return {
          id: fullData.id,
          patientId: fullData.patientId,
          firstName: fullData.firstName,
          lastName: fullData.lastName,
          phoneNumber: fullData.phoneNumber,
          dateOfBirth: fullData.dateOfBirth,
          gender: fullData.gender,
          isActive: fullData.isActive,
        };
      }

      // Return full patient data for read permission
      return fullData;
    });

    const totalPages = Math.ceil(total / limit);

    return {
      items: items as PatientResponseDto[], // Limited data is a subset of full DTO
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  async findOne(id: string): Promise<PatientResponseDto> {
    const patient = await this.patientRepository.findByIdWithRelations(id);

    if (!patient) {
      throw new NotFoundException(`Patient with ID ${id} not found`);
    }

    return PatientResponseDto.fromEntity(patient as unknown as Record<string, unknown>);
  }

  async update(id: string, updatePatientDto: UpdatePatientDto): Promise<PatientResponseDto> {
    const patient = await this.patientRepository.findById(id);

    if (!patient) {
      throw new NotFoundException(`Patient with ID ${id} not found`);
    }

    // Check if phone number is being changed and if it conflicts
    if (updatePatientDto.phoneNumber && updatePatientDto.phoneNumber !== patient.phoneNumber) {
      const existingPatient = await this.patientRepository.findByPhoneNumber(
        updatePatientDto.phoneNumber,
      );

      if (existingPatient && existingPatient.id !== id) {
        throw new ConflictException('A patient with this phone number already exists');
      }
    }

    // Handle referral logic if referredBy is being added/changed
    if (updatePatientDto.referredBy !== undefined) {
      if (updatePatientDto.referredBy) {
        // Validate new referrer
        await this.validateReferrer(updatePatientDto.referredBy, id);

        // Check if patient already has a referrer
        if (patient.referredBy) {
          throw new BadRequestException('Patient already has a referrer and cannot be changed');
        }

        // Process the new referral
        await this.processReferral(updatePatientDto.referredBy, id);
      }
    }

    const updateData = {
      ...updatePatientDto,
    };

    if (updatePatientDto.dateOfBirth) {
      (updateData as Record<string, unknown>).dateOfBirth = new Date(updatePatientDto.dateOfBirth);
    }

    const savedPatient = await this.patientRepository.update(id, updateData);
    return PatientResponseDto.fromEntity(savedPatient! as unknown as Record<string, unknown>);
  }

  async remove(id: string): Promise<void> {
    const patient = await this.patientRepository.findById(id);

    if (!patient) {
      throw new NotFoundException(`Patient with ID ${id} not found`);
    }

    await this.patientRepository.delete(id);
  }

  async activate(id: string): Promise<PatientResponseDto> {
    const patient = await this.patientRepository.findById(id);

    if (!patient) {
      throw new NotFoundException(`Patient with ID ${id} not found`);
    }

    const savedPatient = await this.patientRepository.update(id, { isActive: true });
    return PatientResponseDto.fromEntity(savedPatient! as unknown as Record<string, unknown>);
  }

  async deactivate(id: string): Promise<PatientResponseDto> {
    const patient = await this.patientRepository.findById(id);

    if (!patient) {
      throw new NotFoundException(`Patient with ID ${id} not found`);
    }

    await this.patientRepository.deactivatePatient(id);
    const updatedPatient = await this.patientRepository.findById(id);
    return PatientResponseDto.fromEntity(updatedPatient! as unknown as Record<string, unknown>);
  }

  async searchPatients(query: PatientSearchQueryDto, hasReadPermission: boolean = false) {
    const { q, limit = REFERRAL_CONSTANTS.SEARCH_LIMIT, offset = 0, excludeId } = query;

    const searchFilters = {
      searchTerm: q,
      limit,
      offset,
      isActive: true,
      ...(excludeId && { excludeId }),
    };

    const patients = await this.patientRepository.searchPatients(searchFilters);

    const countFilters = {
      searchTerm: q,
      isActive: true,
      ...(excludeId && { excludeId }),
    };

    const total = await this.patientRepository.countSearchResults(countFilters);

    const results = patients.map((patient) => {
      if (hasReadPermission) {
        // Return full search result data for read permission
        return PatientSearchResultDto.fromEntity(patient as unknown as Record<string, unknown>);
      } else {
        // Return limited search data for search permission only
        const fullData = PatientSearchResultDto.fromEntity(
          patient as unknown as Record<string, unknown>,
        );
        return {
          id: fullData.id,
          patientId: fullData.patientId,
          firstName: fullData.firstName,
          lastName: fullData.lastName,
          phoneNumber: fullData.phoneNumber,
          isActive: fullData.isActive,
        };
      }
    });

    // Calculate page number from offset and limit
    const page = Math.floor(offset / limit) + 1;

    return {
      items: results,
      pagination: {
        page,
        limit,
        total,
      },
    };
  }

  async getPatientReferralStats(patientId: string) {
    const patient = await this.patientRepository.findById(patientId);

    if (!patient) {
      throw new NotFoundException(`Patient with ID ${patientId} not found`);
    }

    const stats = await this.referralTrackingRepository.getReferralStats(patientId);

    return {
      success: true,
      message: 'Referral statistics retrieved successfully',
      data: {
        patientId,
        totalReferrals: patient.totalReferrals,
        referralPoints: patient.referralPoints,
        pointsPerReferral: REFERRAL_CONSTANTS.POINTS_PER_REFERRAL,
        referralHistory: stats.referralsMade,
        referredBy: stats.referralReceived,
      },
      path: `/patients/${patientId}/referral-stats`,
    };
  }

  private async validateReferrer(referrerId: string, patientId?: string): Promise<void> {
    // Check if referrer exists and is active
    const referrer = await this.patientRepository.findById(referrerId);
    if (!referrer) {
      throw new BadRequestException('Referrer patient not found');
    }

    if (!referrer.isActive) {
      throw new BadRequestException('Referrer patient is not active');
    }

    // Prevent self-referral (only if patientId is provided)
    if (patientId && referrerId === patientId) {
      throw new BadRequestException('Patient cannot refer themselves');
    }
  }

  private async processReferral(referrerId: string, referredPatientId: string): Promise<void> {
    // Check if referral already exists
    const existingReferral = await this.referralTrackingRepository.referralExists(
      referrerId,
      referredPatientId,
    );
    if (existingReferral) {
      throw new BadRequestException('Referral relationship already exists');
    }

    // Create referral tracking record
    await this.referralTrackingRepository.create({
      referringPatientId: referrerId,
      referredPatientId,
      pointsAwarded: REFERRAL_CONSTANTS.POINTS_PER_REFERRAL,
    });

    // Update referrer's points and total referrals
    const referrer = await this.patientRepository.findById(referrerId);
    if (referrer) {
      await this.patientRepository.update(referrerId, {
        referralPoints: referrer.referralPoints + REFERRAL_CONSTANTS.POINTS_PER_REFERRAL,
        totalReferrals: referrer.totalReferrals + 1,
      });
    }
  }
}
