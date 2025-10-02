import { VisitStatus, VisitPriority, VisitType } from '../../enums/visit.enum';

export interface Visit {
  id: string;
  visitNumber: string; // Unique visit number (e.g., VST-001)
  patientId: string;
  patient: {
    id: string;
    patientId: string;
    firstName: string;
    lastName: string;
    phone: string;
    email?: string;
  };
  serviceId: string;
  service: {
    id: string;
    code: string;
    name: string;
    price: number;
    duration?: number;
    category: string;
  };
  scheduledAt: string;
  status: VisitStatus;
  notes?: string;
  reason?: string;
  chiefComplaint: string;
  priority: VisitPriority;
  visitType: VisitType;
  createdAt: string;
  updatedAt: string;
}

export interface CreateVisitRequest {
  patientId: string;
  serviceId: string;
  scheduledAt: string;
  notes?: string;
  reason?: string;
  chiefComplaint: string;
  priority?: VisitPriority;
  serviceIds?: string[]; // Additional services for this visit
}

export interface CreateWalkInVisitRequest {
  patientId: string;
  serviceId: string;
  assignedUserId: string;
  notes?: string;
  reason?: string;
  chiefComplaint: string;
  priority?: VisitPriority;
  serviceIds?: string[]; // Additional services for this visit
}

export interface UpdateVisitRequest extends Partial<CreateVisitRequest> {
  status?: VisitStatus;
}

export interface VisitsListResponse {
  statusCode: number;
  message: string;
  data: {
    items: Visit[];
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

export interface VisitsQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: VisitStatus;
  patientId?: string;
  serviceId?: string;
  doctorId?: string;
  startDate?: string;
  endDate?: string;
  visitType?: VisitType;
  priority?: VisitPriority;
}

export interface VisitResponse {
  statusCode: number;
  message: string;
  data: Visit;
  timestamp: string;
  path: string;
}

// Re-export enums for convenience
export { VisitStatus, VisitPriority, VisitType };
