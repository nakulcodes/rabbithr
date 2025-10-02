import { IsString, IsArray, IsOptional, IsBoolean } from 'class-validator';

export class UpdateRoleDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  displayName?: string;

  @IsArray()
  @IsOptional()
  @IsString({ each: true })
  permissions?: string[];

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
