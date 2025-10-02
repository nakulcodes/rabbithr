import {
  IsEnum,
  IsOptional,
  IsUUID,
  IsString,
  IsDateString,
  IsArray,
  MaxLength,
} from 'class-validator';
import { VisitPriority, VisitType, VisitStatus } from '../../enums/visit.enum';

export class UpdateVisitDto {
  @IsUUID()
  @IsOptional()
  patientId?: string;

  @IsUUID()
  @IsOptional()
  serviceId?: string;

  @IsDateString()
  @IsOptional()
  scheduledAt?: string;

  @IsEnum(VisitType)
  @IsOptional()
  visitType?: VisitType;

  @IsUUID()
  @IsOptional()
  assignedUserId?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  notes?: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  reason?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  chiefComplaint?: string;

  @IsEnum(VisitPriority)
  @IsOptional()
  priority?: VisitPriority;

  @IsArray()
  @IsUUID('4', { each: true })
  @IsOptional()
  serviceIds?: string[];

  @IsEnum(VisitStatus)
  @IsOptional()
  status?: VisitStatus;

  @IsUUID()
  @IsOptional()
  convertedByUserId?: string; // For visit conversion
}
