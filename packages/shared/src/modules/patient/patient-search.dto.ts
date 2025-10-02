import {
  IsString,
  IsOptional,
  IsUUID,
  IsInt,
  Min,
  Max,
  MinLength,
  MaxLength,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class PatientSearchQueryDto {
  @IsString()
  @MinLength(2, { message: 'Search query must be at least 2 characters' })
  @MaxLength(100, { message: 'Search query must be no more than 100 characters' })
  q!: string;

  @IsOptional()
  @IsInt({ message: 'Limit must be a number' })
  @Min(1, { message: 'Limit must be at least 1' })
  @Max(50, { message: 'Limit must be no more than 50' })
  @Transform(({ value }) => parseInt(value))
  limit?: number;

  @IsOptional()
  @IsInt({ message: 'Offset must be a number' })
  @Min(0, { message: 'Offset must be at least 0' })
  @Transform(({ value }) => parseInt(value))
  offset?: number;

  @IsOptional()
  @IsUUID('4', { message: 'Exclude ID must be a valid UUID' })
  excludeId?: string;
}

export class PatientSearchResultDto {
  id!: string;
  patientId!: string;
  firstName!: string;
  lastName!: string;
  phoneNumber!: string;
  referralPoints!: number;
  totalReferrals!: number;
  isActive!: boolean;

  static fromEntity(patient: Record<string, unknown>): PatientSearchResultDto {
    const dto = new PatientSearchResultDto();
    dto.id = patient.id as string;
    dto.patientId = patient.patientId as string;
    dto.firstName = patient.firstName as string;
    dto.lastName = patient.lastName as string;
    dto.phoneNumber = patient.phoneNumber as string;
    dto.referralPoints = (patient.referralPoints as number) || 0;
    dto.totalReferrals = (patient.totalReferrals as number) || 0;
    dto.isActive = patient.isActive as boolean;
    return dto;
  }
}

export class PatientSearchResponseDto {
  success!: boolean;
  message!: string;
  data!: PatientSearchResultDto[];
  pagination!: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
  path!: string;
}
