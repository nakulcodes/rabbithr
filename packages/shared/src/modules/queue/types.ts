import { QueueStatus, Priority as QueuePriority, QueueType } from '../../enums/queue.enum';

export interface Queue {
  id: string;
  queueNumber: string;
  status: QueueStatus;
  priority: QueuePriority;
  queueType: QueueType;
  calledAt?: string;
  patient: {
    id: string;
    patientId: string;
    firstName: string;
    lastName: string;
    phone: string;
    email?: string;
  };
  visit?: {
    id: string;
    visitNumber: string;
    chiefComplaint: string;
    reason?: string;
  };
  assignedUser: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  positionInQueue: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateQueueRequest {
  queueNumber: string;
  priority?: QueuePriority;
  queueType: QueueType;
  patientId: string;
  visitId?: string;
  assignedUserId: string;
  notes?: string;
}

export interface UpdateQueueRequest extends Partial<CreateQueueRequest> {
  status?: QueueStatus;
  calledAt?: string;
  positionInQueue?: number;
}

export interface QueuesListResponse {
  statusCode: number;
  message: string;
  data: {
    items: Queue[];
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

export interface QueuesQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: QueueStatus;
  queueType?: QueueType;
  priority?: QueuePriority;
  assignedUserId?: string;
  patientId?: string;
  startDate?: string;
  endDate?: string;
}

export interface QueueResponse {
  statusCode: number;
  message: string;
  data: Queue;
  timestamp: string;
  path: string;
}

// Re-export enums for convenience
export { QueueStatus, QueuePriority, QueueType };
