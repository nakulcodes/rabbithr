import { IsString, IsEnum, IsOptional, MinLength, MaxLength } from 'class-validator';
import { QueueType, Priority } from '../../enums/queue.enum';

export class CreateQueueDto {
  @IsString()
  @MinLength(1)
  @MaxLength(20)
  @IsOptional()
  queueNumber?: string;

  @IsEnum(Priority)
  @IsOptional()
  priority?: Priority;

  @IsEnum(QueueType)
  queueType!: QueueType;

  @IsString()
  patientId!: string;

  @IsString()
  @IsOptional()
  visitId?: string;

  @IsString()
  assignedUserId!: string;

  @IsString()
  @IsOptional()
  notes?: string;
}
