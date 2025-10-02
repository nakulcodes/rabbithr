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

// Re-export types for convenience
export type {
  Queue,
  CreateQueueRequest,
  UpdateQueueRequest,
  QueuesQueryParams,
  QueueStatus,
  QueuePriority,
  QueueType,
};

const QUEUES_QUERY_KEYS = {
  all: ['queues'] as const,
  lists: () => [...QUEUES_QUERY_KEYS.all, 'list'] as const,
  list: (params: QueuesQueryParams) =>
    [...QUEUES_QUERY_KEYS.lists(), params] as const,
  details: () => [...QUEUES_QUERY_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...QUEUES_QUERY_KEYS.details(), id] as const,
  byType: (queueType: string) =>
    [...QUEUES_QUERY_KEYS.all, 'type', queueType] as const,
  stats: (queueType?: string) =>
    [...QUEUES_QUERY_KEYS.all, 'stats', queueType] as const,
};

export function useQueues(params: QueuesQueryParams = {}) {
  return useQuery({
    queryKey: QUEUES_QUERY_KEYS.list(params),
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      if (params.page) searchParams.set('page', params.page.toString());
      if (params.limit) searchParams.set('limit', params.limit.toString());
      if (params.search) searchParams.set('search', params.search);
      if (params.status) searchParams.set('status', params.status);
      if (params.queueType) searchParams.set('queueType', params.queueType);
      if (params.patientId) searchParams.set('patientId', params.patientId);
      if (params.assignedUserId)
        searchParams.set('assignedUserId', params.assignedUserId);
      if (params.priority) searchParams.set('priority', params.priority);
      if (params.startDate) searchParams.set('startDate', params.startDate);
      if (params.endDate) searchParams.set('endDate', params.endDate);

      const response = await apiClient.getPaginated<Queue>(
        `/queue?${searchParams.toString()}`,
      );

      // Map the response to match the expected structure
      return {
        data: response.data.data.items,
        pagination: response.data.data.pagination,
      };
    },
    staleTime: 1000 * 30, // 30 seconds
  });
}

export function useQueue(id: string) {
  return useQuery({
    queryKey: QUEUES_QUERY_KEYS.detail(id),
    queryFn: async () => {
      const response = await apiClient.get<Queue>(`/queue/${id}`);
      return response.data.data;
    },
    enabled: !!id,
    staleTime: 1000 * 60, // 1 minute
  });
}

export function useQueuesByType(
  queueType: string,
  params: QueuesQueryParams = {},
) {
  return useQuery({
    queryKey: QUEUES_QUERY_KEYS.byType(queueType),
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      if (params.page) searchParams.set('page', params.page.toString());
      if (params.limit) searchParams.set('limit', params.limit.toString());
      if (params.search) searchParams.set('search', params.search);
      if (params.status) searchParams.set('status', params.status);
      if (params.patientId) searchParams.set('patientId', params.patientId);
      if (params.assignedUserId)
        searchParams.set('assignedUserId', params.assignedUserId);
      if (params.priority) searchParams.set('priority', params.priority);

      const response = await apiClient.getPaginated<Queue>(
        `/queue/type/${queueType}?${searchParams.toString()}`,
      );
      return {
        data: response.data.data.items,
        pagination: response.data.data.pagination,
      };
    },
    staleTime: 1000 * 30, // 30 seconds
  });
}

export function useQueueStats(queueType?: string) {
  return useQuery({
    queryKey: QUEUES_QUERY_KEYS.stats(queueType),
    queryFn: async () => {
      const url = queueType
        ? `/queue/stats?queueType=${queueType}`
        : '/queue/stats';
      const response = await apiClient.get<any>(url);
      return response.data.data;
    },
    staleTime: 1000 * 60, // 1 minute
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
      queryClient.invalidateQueries({ queryKey: QUEUES_QUERY_KEYS.lists() });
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
      const response = await apiClient.patch<Queue>(`/queue/${id}`, queueData);
      return response.data.data;
    },
    onSuccess: (data: Queue) => {
      queryClient.invalidateQueries({ queryKey: QUEUES_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({
        queryKey: QUEUES_QUERY_KEYS.detail(data.id),
      });
      queryClient.invalidateQueries({ queryKey: QUEUES_QUERY_KEYS.stats() });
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
      queryClient.invalidateQueries({ queryKey: QUEUES_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: QUEUES_QUERY_KEYS.stats() });
    },
  });
}

export function useCallNextPatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      queueType,
      assignedUserId,
    }: {
      queueType: string;
      assignedUserId?: string;
    }) => {
      const url = `/queue/call-next/${queueType}`;
      const response = await apiClient.post<Queue>(url, {
        assignedUserId,
      });
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUEUES_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: QUEUES_QUERY_KEYS.stats() });
    },
  });
}

export function useCheckInPatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.patch<Queue>(`/queue/${id}/check-in`);
      return response.data.data;
    },
    onSuccess: (data: Queue) => {
      queryClient.invalidateQueries({ queryKey: QUEUES_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({
        queryKey: QUEUES_QUERY_KEYS.detail(data.id),
      });
      queryClient.invalidateQueries({ queryKey: QUEUES_QUERY_KEYS.stats() });
    },
  });
}

export function useCompleteService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, notes }: { id: string; notes?: string }) => {
      const response = await apiClient.patch<Queue>(`/queue/${id}/complete`, {
        notes,
      });
      return response.data.data;
    },
    onSuccess: (data: Queue) => {
      queryClient.invalidateQueries({ queryKey: QUEUES_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({
        queryKey: QUEUES_QUERY_KEYS.detail(data.id),
      });
      queryClient.invalidateQueries({ queryKey: QUEUES_QUERY_KEYS.stats() });
    },
  });
}

export function useCancelQueue() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason?: string }) => {
      const response = await apiClient.patch<Queue>(`/queue/${id}/cancel`, {
        reason,
      });
      return response.data.data;
    },
    onSuccess: (data: Queue) => {
      queryClient.invalidateQueries({ queryKey: QUEUES_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({
        queryKey: QUEUES_QUERY_KEYS.detail(data.id),
      });
      queryClient.invalidateQueries({ queryKey: QUEUES_QUERY_KEYS.stats() });
    },
  });
}

export function useSkipPatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason?: string }) => {
      const response = await apiClient.patch<Queue>(`/queue/${id}/skip`, {
        reason,
      });
      return response.data.data;
    },
    onSuccess: (data: Queue) => {
      queryClient.invalidateQueries({ queryKey: QUEUES_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({
        queryKey: QUEUES_QUERY_KEYS.detail(data.id),
      });
      queryClient.invalidateQueries({ queryKey: QUEUES_QUERY_KEYS.stats() });
    },
  });
}

export function useTransferQueue() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      targetQueueType,
      reason,
    }: {
      id: string;
      targetQueueType: string;
      reason?: string;
    }) => {
      const response = await apiClient.patch<Queue>(`/queue/${id}/transfer`, {
        targetQueueType,
        reason,
      });
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUEUES_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: QUEUES_QUERY_KEYS.stats() });
    },
  });
}

export function useAddVisitToQueue() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      visitId,
      queueType,
      assignedUserId,
    }: {
      visitId: string;
      queueType: string;
      assignedUserId?: string;
    }) => {
      const response = await apiClient.post<Queue>(
        `/queue/from-visit/${visitId}`,
        { queueType, assignedUserId },
      );
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUEUES_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: QUEUES_QUERY_KEYS.stats() });
    },
  });
}
