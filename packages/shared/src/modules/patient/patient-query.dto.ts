import { IsString, IsOptional, IsUUID, IsInt, Min, Max, IsBoolean, IsEnum } from 'class-validator';
import { Transform } from 'class-transformer';
import { Gender } from '../../enums/patient.enum';

export class PatientQueryDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  @Transform(({ value }) => parseInt(value))
  page?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  @Transform(({ value }) => parseInt(value))
  limit?: number;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsEnum(Gender)
  gender?: Gender;

  // For specific patient search (used in referral search)
  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @IsUUID('4')
  excludeId?: string;
}
