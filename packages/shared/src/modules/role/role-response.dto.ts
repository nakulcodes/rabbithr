export class RoleResponseDto {
  id!: string;
  name!: string;
  description?: string;
  permissions!: string[];
  isSystem!: boolean;
  createdAt!: Date;
  updatedAt!: Date;
}

export class PermissionsResponseDto {
  permissions!: string[];
}
