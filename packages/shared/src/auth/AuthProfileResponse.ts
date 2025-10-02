import { Type } from 'class-transformer';

import { Theme } from '../Theme';
import { UserRole } from './UserRole';

export class AuthProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  theme: Theme;
  role: UserRole;
  isActive: boolean;
  isEmailVerified: boolean;
}

export class AuthProfileResponse {
  @Type(() => Date)
  expiresAt: Date;

  @Type(() => AuthProfile)
  user: AuthProfile;
}
