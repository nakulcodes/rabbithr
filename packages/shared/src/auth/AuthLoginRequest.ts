import { IsEmail, IsString, MinLength } from 'class-validator';

export class AuthLoginRequest {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;
}
