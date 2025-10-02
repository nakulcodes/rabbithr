import { IsBoolean, IsOptional, IsString, IsNumber, IsEnum, IsUUID } from 'class-validator';
import { ServiceCategory } from '../../enums/service.enum';

export class UpdateServiceDto {
  @IsString()
  @IsOptional()
  code?: string;

  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(ServiceCategory)
  @IsOptional()
  category?: ServiceCategory;

  @IsNumber()
  @IsOptional()
  price?: number;

  @IsNumber()
  @IsOptional()
  duration?: number;

  @IsBoolean()
  @IsOptional()
  requiresAppointment?: boolean;

  @IsUUID()
  @IsOptional()
  assignedUserId?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
