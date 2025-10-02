import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  MinLength,
  MaxLength,
  IsEnum,
  Min,
  Max,
  IsUUID,
} from 'class-validator';
import { ServiceCategory } from '../../enums/service.enum';

export class CreateServiceDto {
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  code!: string; // Service code (e.g., CONS-001)

  @IsString()
  @MinLength(1)
  @MaxLength(255)
  name!: string; // Service name

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(ServiceCategory)
  category!: ServiceCategory;

  @IsNumber()
  @Min(0)
  price!: number; // Price in paise

  @IsNumber()
  @IsOptional()
  @Min(1)
  @Max(1440) // Max 24 hours in minutes
  duration?: number; // Duration in minutes

  @IsBoolean()
  @IsOptional()
  requiresAppointment?: boolean;

  @IsUUID()
  @IsOptional()
  assignedUserId?: string; // Doctor/user assigned to this service
}
