import { IsString, IsEnum, IsOptional, IsBoolean, IsNumber, IsDateString } from 'class-validator';
import { QueueStatus, Priority } from '../../enums/queue.enum';

export class UpdateQueueDto {
  @IsEnum(QueueStatus)
  @IsOptional()
  status?: QueueStatus;

  @IsEnum(Priority)
  @IsOptional()
  priority?: Priority;

  @IsDateString()
  @IsOptional()
  checkInTime?: string;

  @IsDateString()
  @IsOptional()
  startTime?: string;

  @IsDateString()
  @IsOptional()
  endTime?: string;

  @IsDateString()
  @IsOptional()
  calledAt?: string;

  @IsNumber()
  @IsOptional()
  actualDuration?: number;

  @IsString()
  @IsOptional()
  assignedUserId?: string;

  @IsNumber()
  @IsOptional()
  positionInQueue?: number;

  @IsString()
  @IsOptional()
  reasonForVisit?: string;

  @IsString()
  @IsOptional()
  symptoms?: string;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsString()
  @IsOptional()
  specialInstructions?: string;

  @IsString()
  @IsOptional()
  chiefComplaint?: string;

  @IsString()
  @IsOptional()
  transferReason?: string;

  @IsString()
  @IsOptional()
  transferredFromQueueId?: string;

  @IsNumber()
  @IsOptional()
  actualCost?: number;

  @IsString()
  @IsOptional()
  cancellationReason?: string;

  @IsBoolean()
  @IsOptional()
  requiresFollowUp?: boolean;

  @IsDateString()
  @IsOptional()
  suggestedFollowUpDate?: string;

  @IsString()
  @IsOptional()
  followUpNotes?: string;
}
