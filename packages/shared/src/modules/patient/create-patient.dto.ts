import {
  IsString,
  IsEmail,
  IsOptional,
  IsEnum,
  IsDateString,
  IsUUID,
  MinLength,
  MaxLength,
} from 'class-validator';
import { Gender, BloodGroup, MaritalStatus } from '../../enums/patient.enum';

export class CreatePatientDto {
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  firstName!: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  middleName?: string;

  @IsString()
  @MinLength(1)
  @MaxLength(255)
  lastName!: string;

  // ✅ NEW FIELD
  @IsString({ message: 'Father name must be a valid text' })
  @MinLength(1, { message: 'Father name is required' })
  @MaxLength(255, { message: 'Father name is too long' })
  fatherName!: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString({ message: 'Phone number must be a valid text' })
  @MinLength(10, { message: 'Phone number must be at least 10 digits' })
  @MaxLength(20, { message: 'Phone number must be no more than 20 characters' })
  phoneNumber!: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  alternatePhoneNumber?: string;

  @IsDateString()
  dateOfBirth!: string;

  @IsEnum(Gender)
  gender!: Gender;

  @IsEnum(BloodGroup)
  @IsOptional()
  bloodGroup?: BloodGroup;

  @IsEnum(MaritalStatus)
  @IsOptional()
  maritalStatus?: MaritalStatus;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  occupation?: string;

  @IsString({ message: 'Address is required' })
  @MinLength(1, { message: 'Please enter a valid address' })
  address!: string;

  @IsString({ message: 'City must be a valid text' })
  @MinLength(1, { message: 'City is required' })
  @MaxLength(100, { message: 'City name is too long' })
  city!: string;

  @IsString({ message: 'State must be a valid text' })
  @MinLength(1, { message: 'State is required' })
  @MaxLength(100, { message: 'State name is too long' })
  state!: string;

  @IsString({ message: 'Postal code must be a valid text' })
  @MinLength(1, { message: 'Postal code is required' })
  @MaxLength(20, { message: 'Postal code is too long' })
  postalCode!: string;

  @IsString({ message: 'Country must be a valid text' })
  @MinLength(1, { message: 'Country is required' })
  @MaxLength(100, { message: 'Country name is too long' })
  country!: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  emergencyContactName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  emergencyContactPhone?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  emergencyContactRelation?: string;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsUUID('4', { message: 'Referrer must be a valid UUID' })
  @IsOptional()
  referredBy?: string;
}
