import {
  IsString,
  IsDateString,
  IsOptional,
  IsEnum,
  IsUUID,
  MaxLength,
  IsArray,
} from 'class-validator';
import { VisitPriority, VisitType } from '../../enums/visit.enum';

export class CreateVisitDto {
  @IsUUID()
  patientId!: string;

  @IsUUID()
  serviceId!: string;

  @IsDateString()
  @IsOptional()
  scheduledAt?: string; // Optional for walk-in visits

  @IsEnum(VisitType)
  @IsOptional()
  visitType?: VisitType; // Type of visit

  @IsUUID()
  @IsOptional()
  assignedUserId?: string; // For walk-in visits

  @IsString()
  @IsOptional()
  @MaxLength(500)
  notes?: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  reason?: string; // Reason for visit

  @IsString()
  @MaxLength(500)
  chiefComplaint!: string; // Why patient is visiting

  @IsEnum(VisitPriority)
  @IsOptional()
  priority?: VisitPriority;

  @IsArray()
  @IsUUID('4', { each: true })
  @IsOptional()
  serviceIds?: string[]; // Additional services for this visit
}
