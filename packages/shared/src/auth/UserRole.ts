export enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
}

export const isUserRole = (value: unknown): value is UserRole =>
  typeof value === 'string' && Object.values(UserRole).some((role: string) => role === value);
