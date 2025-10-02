import { ServiceCategory } from '../../enums/service.enum';

export class ServiceResponseDto {
  id!: string;
  code!: string;
  name!: string;
  description?: string | undefined;
  category!: ServiceCategory;
  price!: number; // Price in paise
  duration?: number | undefined; // Duration in minutes
  isActive!: boolean;
  requiresAppointment!: boolean;
  assignedUserId?: string | undefined;
  assignedUser?:
    | {
        id: string;
        firstName: string;
        lastName: string;
        userType: string;
      }
    | undefined;
  createdAt!: Date;
  updatedAt!: Date;

  static fromEntity(service: Record<string, unknown>): ServiceResponseDto {
    const dto = new ServiceResponseDto();

    dto.id = service.id as string;
    dto.code = service.serviceCode as string;
    dto.name = service.serviceName as string;
    dto.description = service.description as string;
    dto.category = service.category as ServiceCategory;
    dto.price = service.price as number;
    dto.duration = service.duration as number;
    dto.isActive = service.isActive as boolean;
    dto.requiresAppointment = service.requiresAppointment as boolean;
    dto.assignedUserId = service.assignedUserId as string;

    // Map assigned user if available
    if (service.assignedUser) {
      const user = service.assignedUser as Record<string, unknown>;
      dto.assignedUser = {
        id: user.id as string,
        firstName: user.firstName as string,
        lastName: user.lastName as string,
        userType: user.userType as string,
      };
    }

    dto.createdAt = service.createdAt as Date;
    dto.updatedAt = service.updatedAt as Date;

    return dto;
  }
}
