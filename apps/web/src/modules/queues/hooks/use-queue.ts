import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import type {
  Queue,
  CreateQueueRequest,
  UpdateQueueRequest,
  QueuesQueryParams,
  QueueStatus,
  QueuePriority,
  QueueType,
} from '@template/shared/client';

// Type for the data field inside API responses (what the backend actually returns in response.data.data)
interface QueueListData {
  items: Queue[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Re-export types for convenience
export type {
  Queue,
  CreateQueueRequest,
  UpdateQueueRequest,
  QueuesQueryParams,
};

// Re-export enums as values (not types)
export { QueueStatus, QueuePriority, QueueType };

const QUEUE_QUERY_KEYS = {
  all: ['queues'] as const,
  lists: () => [...QUEUE_QUERY_KEYS.all, 'list'] as const,
  list: (params: QueuesQueryParams) =>
    [...QUEUE_QUERY_KEYS.lists(), params] as const,
  details: () => [...QUEUE_QUERY_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...QUEUE_QUERY_KEYS.details(), id] as const,
};

export function useQueues(params: QueuesQueryParams = {}) {
  return useQuery({
    queryKey: QUEUE_QUERY_KEYS.list(params),
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      if (params.page) searchParams.set('page', params.page.toString());
      if (params.limit) searchParams.set('limit', params.limit.toString());
      if (params.search) searchParams.set('search', params.search);
      if (params.status) searchParams.set('status', params.status);
      if (params.queueType) searchParams.set('queueType', params.queueType);
      if (params.assignedUserId)
        searchParams.set('assignedUserId', params.assignedUserId);
      if (params.patientId) searchParams.set('patientId', params.patientId);
      if ('visitId' in params && params.visitId)
        searchParams.set('visitId', params.visitId as string);
      if (params.priority) searchParams.set('priority', params.priority);

      // apiClient.get<T> expects T to be the type of response.data.data (the inner data field)
      // The API returns: { statusCode, message, data: { items, pagination }, timestamp, path }
      const response = await apiClient.get<QueueListData>(
        `/queue?${searchParams.toString()}`,
      );
      return response.data.data;
    },
    staleTime: 1000 * 30, // 30 seconds - queues change frequently
  });
}

export function useQueue(id: string) {
  return useQuery({
    queryKey: QUEUE_QUERY_KEYS.detail(id),
    queryFn: async () => {
      const response = await apiClient.get<Queue>(`/queue/${id}`);
      return response.data.data;
    },
    enabled: !!id,
    staleTime: 1000 * 30, // 30 seconds
  });
}

export function useCreateQueue() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (queueData: CreateQueueRequest) => {
      const response = await apiClient.post<Queue>('/queue', queueData);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUEUE_QUERY_KEYS.lists() });
    },
  });
}

export function useUpdateQueue() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      ...queueData
    }: UpdateQueueRequest & { id: string }) => {
      // API returns: { statusCode, message, data: Queue, timestamp, path }
      const response = await apiClient.patch<Queue>(`/queue/${id}`, queueData);
      return response.data.data;
    },
    onSuccess: (data: Queue) => {
      queryClient.invalidateQueries({ queryKey: QUEUE_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({
        queryKey: QUEUE_QUERY_KEYS.detail(data.id),
      });
    },
  });
}

export function useDeleteQueue() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/queue/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUEUE_QUERY_KEYS.lists() });
    },
  });
}

export function useCallNextInQueue() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      queueType,
      assignedUserId,
    }: {
      queueType: string;
      assignedUserId: string;
    }) => {
      const response = await apiClient.post<Queue>(
        `/queue/call-next/${queueType}`,
        { assignedUserId },
      );
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUEUE_QUERY_KEYS.lists() });
    },
  });
}

export function useCompleteQueue() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.patch<Queue>(`/queue/${id}`, {
        status: 'completed',
        endTime: new Date().toISOString(),
      });
      return response.data.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: QUEUE_QUERY_KEYS.lists() });
      if (data && 'id' in data) {
        queryClient.invalidateQueries({
          queryKey: QUEUE_QUERY_KEYS.detail(data.id as string),
        });
      }
    },
  });
}

export function useSendToQueue() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      visitId,
      patientId,
      queueType,
      assignedUserId,
      priority = 'normal',
      notes,
    }: {
      visitId?: string;
      patientId: string;
      queueType:
        | 'optometrist'
        | 'doctor'
        | 'billing'
        | 'pharmacy'
        | 'investigation';
      assignedUserId: string;
      priority?: 'low' | 'normal' | 'high' | 'urgent' | 'emergency';
      notes?: string;
    }) => {
      const response = await apiClient.post<Queue>('/queue', {
        visitId,
        patientId,
        queueType,
        assignedUserId,
        priority,
        notes,
      });
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUEUE_QUERY_KEYS.lists() });
    },
  });
}

// User-Centric Queue Hooks (RESTful)
export function useMyQueue() {
  return useQuery({
    queryKey: [...QUEUE_QUERY_KEYS.all, 'my-queue'] as const,
    queryFn: async () => {
      // RESTful: GET /queue?assignedUserId=current
      const response = await apiClient.get<QueueListData>(
        '/queue?assignedUserId=current',
      );
      return response.data.data.items;
    },
    staleTime: 1000 * 30,
  });
}

export function useMyActiveQueue() {
  return useQuery({
    queryKey: [...QUEUE_QUERY_KEYS.all, 'my-active-queue'] as const,
    queryFn: async () => {
      // RESTful: GET /queue?assignedUserId=current&status=active
      const response = await apiClient.get<QueueListData>(
        '/queue?assignedUserId=current&status=active',
      );
      return response.data.data.items;
    },
    staleTime: 1000 * 15, // 15 seconds for active queue (more frequent updates)
  });
}

export interface QueueStats {
  total: number;
  waiting: number;
  called?: number;
  inProgress: number;
  completed: number;
  cancelled: number;
}

export function useMyQueueStats() {
  return useQuery({
    queryKey: [...QUEUE_QUERY_KEYS.all, 'my-stats'] as const,
    queryFn: async () => {
      // RESTful: GET /queue/statistics?assignedUserId=current
      const response = await apiClient.get<QueueStats>(
        '/queue/statistics?assignedUserId=current',
      );
      return response.data.data;
    },
    staleTime: 1000 * 60, // 1 minute for stats
  });
}

export function useQueuesByUserType() {
  return useQuery({
    queryKey: [...QUEUE_QUERY_KEYS.all, 'by-user-type'] as const,
    queryFn: async () => {
      const response = await apiClient.get<Queue[]>('/queue/by-user-type');
      return response.data.data;
    },
    staleTime: 1000 * 30,
  });
}

// Patient Journey Hooks
export interface PatientJourney {
  currentQueue?: Queue;
  journeyStage: number;
  totalStages: number;
  nextQueue?:
    | 'registration'
    | 'optometrist'
    | 'doctor'
    | 'billing'
    | 'pharmacy';
  isComplete: boolean;
}

export function usePatientJourney(patientId: string) {
  return useQuery({
    queryKey: [...QUEUE_QUERY_KEYS.all, 'patient-journey', patientId] as const,
    queryFn: async () => {
      const response = await apiClient.get<Queue[]>(
        `/queue/patient/${patientId}/journey`,
      );
      return response.data.data;
    },
    enabled: !!patientId,
    staleTime: 1000 * 30,
  });
}

export function usePatientCurrentStatus(patientId: string) {
  return useQuery({
    queryKey: [...QUEUE_QUERY_KEYS.all, 'patient-status', patientId] as const,
    queryFn: async () => {
      const response = await apiClient.get<PatientJourney>(
        `/queue/patient/${patientId}/status`,
      );
      return response.data.data;
    },
    enabled: !!patientId,
    staleTime: 1000 * 15, // 15 seconds for current status
  });
}

// New Queue Workflow Hooks
export function useCallPatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (queueId: string) => {
      const response = await apiClient.patch<Queue>(`/queue/${queueId}`, {
        status: 'called',
        calledAt: new Date().toISOString(),
      });
      return response.data?.data || response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...QUEUE_QUERY_KEYS.all, 'my-queue'],
      });
      queryClient.invalidateQueries({
        queryKey: [...QUEUE_QUERY_KEYS.all, 'my-active-queue'],
      });
      queryClient.invalidateQueries({
        queryKey: [...QUEUE_QUERY_KEYS.all, 'my-stats'],
      });
    },
  });
}

export function useCheckInPatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (queueId: string) => {
      const response = await apiClient.patch<Queue>(`/queue/${queueId}`, {
        status: 'in_progress',
        checkInTime: new Date().toISOString(),
        startTime: new Date().toISOString(),
      });
      return response.data?.data || response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...QUEUE_QUERY_KEYS.all, 'my-queue'],
      });
      queryClient.invalidateQueries({
        queryKey: [...QUEUE_QUERY_KEYS.all, 'my-active-queue'],
      });
      queryClient.invalidateQueries({
        queryKey: [...QUEUE_QUERY_KEYS.all, 'my-stats'],
      });
    },
  });
}

export function useCheckOutPatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      queueId,
      action,
      transferToUserId,
      notes,
    }: {
      queueId: string;
      action: 'complete' | 'transfer';
      transferToUserId?: string;
      notes?: string;
    }) => {
      const response = await apiClient.post(`/queue/${queueId}/checkout`, {
        action,
        transferToUserId,
        notes,
      });
      return response.data?.data || response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...QUEUE_QUERY_KEYS.all, 'my-queue'],
      });
      queryClient.invalidateQueries({
        queryKey: [...QUEUE_QUERY_KEYS.all, 'my-active-queue'],
      });
      queryClient.invalidateQueries({
        queryKey: [...QUEUE_QUERY_KEYS.all, 'my-stats'],
      });
      // Also invalidate visit-related queries since visit status gets updated
      queryClient.invalidateQueries({ queryKey: ['visits'] });
    },
  });
}

// Admin-specific hooks
export function useAllQueuesAdmin(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: [...QUEUE_QUERY_KEYS.all, 'admin', 'all'],
    queryFn: async () => {
      const response = await apiClient.get<QueueListData>('/queue/admin/all');
      return response.data?.data || response.data;
    },
    staleTime: 1000 * 30, // 30 seconds
    enabled: options?.enabled ?? true,
  });
}

export function useQueuesByUserAdmin(
  userId: string | null,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: [...QUEUE_QUERY_KEYS.all, 'admin', 'user', userId],
    queryFn: async () => {
      if (!userId) return { items: [] };
      const response = await apiClient.get<QueueListData>(
        `/queue/admin/user/${userId}`,
      );
      return response.data?.data || response.data;
    },
    enabled: (options?.enabled ?? true) && !!userId,
    staleTime: 1000 * 30, // 30 seconds
  });
}

export function useGlobalQueueStats(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: [...QUEUE_QUERY_KEYS.all, 'admin', 'stats', 'global'],
    queryFn: async () => {
      const response = await apiClient.get<QueueStats>(
        '/queue/admin/stats/global',
      );
      return response.data?.data || response.data;
    },
    staleTime: 1000 * 60, // 1 minute
    enabled: options?.enabled ?? true,
  });
}

export function useUserQueueStats(
  userId: string | null,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: [...QUEUE_QUERY_KEYS.all, 'admin', 'stats', 'user', userId],
    queryFn: async () => {
      if (!userId) return null;
      const response = await apiClient.get<QueueStats>(
        `/queue/statistics?assignedUserId=${userId}`,
      );
      return response.data?.data || response.data;
    },
    enabled: (options?.enabled ?? true) && !!userId,
    staleTime: 1000 * 60, // 1 minute
  });
}
