import { IsBoolean, IsOptional } from 'class-validator';
import { CreatePatientDto } from './create-patient.dto';

// Note: We can't use PartialType from @nestjs/mapped-types in shared package
// This is a manual partial implementation
export class UpdatePatientDto {
  @IsOptional()
  firstName?: string;

  @IsOptional()
  middleName?: string;

  @IsOptional()
  lastName?: string;

  @IsOptional()
  fatherName?: string; // ✅ Added Father's Name

  @IsOptional()
  email?: string;

  @IsOptional()
  phoneNumber?: string;

  @IsOptional()
  alternatePhoneNumber?: string;

  @IsOptional()
  dateOfBirth?: string;

  @IsOptional()
  gender?: CreatePatientDto['gender'];

  @IsOptional()
  bloodGroup?: CreatePatientDto['bloodGroup'];

  @IsOptional()
  maritalStatus?: CreatePatientDto['maritalStatus'];

  @IsOptional()
  occupation?: string;

  @IsOptional()
  address?: string;

  @IsOptional()
  city?: string;

  @IsOptional()
  state?: string;

  @IsOptional()
  postalCode?: string;

  @IsOptional()
  country?: string;

  @IsOptional()
  emergencyContactName?: string;

  @IsOptional()
  emergencyContactPhone?: string;

  @IsOptional()
  emergencyContactRelation?: string;

  @IsOptional()
  notes?: string;

  @IsOptional()
  referredBy?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
