import { ServiceCategory } from '../../enums/service.enum';

export interface Service {
  id: string;
  code: string; // Unique service code (e.g., CONS-001)
  name: string;
  description?: string;
  category: ServiceCategory;
  price: number; // In paise
  duration?: number; // Duration in minutes
  isActive: boolean;
  requiresAppointment: boolean;
  assignedUserId?: string;
  assignedUser?: {
    id: string;
    firstName: string;
    lastName: string;
    userType: string;
  };
  department?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateServiceRequest {
  code: string;
  name: string;
  description?: string;
  category: ServiceCategory;
  price: number;
  duration?: number;
  requiresAppointment?: boolean;
  assignedUserId?: string;
}

export interface UpdateServiceRequest extends Partial<CreateServiceRequest> {
  isActive?: boolean;
}

export interface ServicesListResponse {
  statusCode: number;
  message: string;
  data: {
    items: Service[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
  timestamp: string;
  path: string;
}

export interface ServicesQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: ServiceCategory;
  isActive?: boolean;
  assignedUserId?: string;
}

export interface ServiceResponse {
  success: boolean;
  message: string;
  data: Service;
  path: string;
}

// Re-export ServiceCategory for convenience
export { ServiceCategory };
