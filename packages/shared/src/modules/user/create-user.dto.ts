import { IsEmail, IsString, IsNotEmpty, IsEnum, IsUUID, MinLength } from 'class-validator';
import { UserType } from '../../enums/user.enum';

export class CreateUserDto {
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password!: string;

  @IsString()
  @IsNotEmpty()
  firstName!: string;

  @IsString()
  @IsNotEmpty()
  lastName!: string;

  @IsEnum(UserType)
  @IsNotEmpty()
  userType!: UserType;

  @IsUUID()
  @IsNotEmpty()
  roleId!: string;
}
