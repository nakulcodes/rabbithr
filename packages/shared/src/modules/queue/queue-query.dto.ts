import {
  IsOptional,
  IsEnum,
  IsUUID,
  IsDateString,
  IsBoolean,
  IsString,
  ValidateIf,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { QueueType } from '../../enums/queue.enum';

export class QueueQueryDto {
  @IsOptional()
  @IsEnum(QueueType)
  type?: QueueType;

  @IsOptional()
  @IsString()
  status?: string; // Changed from QueueStatus to string to support 'active' and other status values

  @IsOptional()
  @IsUUID()
  patientId?: string;

  @IsOptional()
  @IsString()
  @ValidateIf((_, value) => value !== 'current' && value !== 'me')
  @IsUUID()
  assignedUserId?: string; // Allow 'current', 'me', or valid UUID

  @IsOptional()
  @IsDateString()
  date?: string;

  @IsOptional()
  @IsString()
  queueNumber?: string; // Support for GET /queue?queueNumber=X

  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  today?: boolean;

  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  active?: boolean;

  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  myQueue?: boolean; // Legacy support - will be deprecated
}
