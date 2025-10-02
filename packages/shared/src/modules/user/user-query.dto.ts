import { Transform } from 'class-transformer';
import { IsOptional, IsBoolean, IsString, IsEnum } from 'class-validator';
import { PaginationQueryDto } from '../../dto/pagination-query.dto';
import { UserType } from '../../enums/user.enum';

export class UserQueryDto extends PaginationQueryDto {
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsEnum(UserType)
  userType?: UserType;

  @IsOptional()
  @IsString()
  role?: string;
}
