import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import type {
  Visit,
  CreateVisitRequest,
  CreateWalkInVisitRequest,
  UpdateVisitRequest,
  VisitsListResponse,
  VisitsQueryParams,
  VisitStatus,
  VisitPriority,
  VisitType,
} from '@template/shared/client';

// Re-export types for convenience
export type {
  Visit,
  CreateVisitRequest,
  CreateWalkInVisitRequest,
  UpdateVisitRequest,
  VisitsListResponse,
  VisitsQueryParams,
  VisitStatus,
  VisitPriority,
  VisitType,
};

const VISITS_QUERY_KEYS = {
  all: ['visits'] as const,
  lists: () => [...VISITS_QUERY_KEYS.all, 'list'] as const,
  list: (params: VisitsQueryParams) =>
    [...VISITS_QUERY_KEYS.lists(), params] as const,
  details: () => [...VISITS_QUERY_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...VISITS_QUERY_KEYS.details(), id] as const,
};

export function useVisits(params: VisitsQueryParams = {}) {
  return useQuery({
    queryKey: VISITS_QUERY_KEYS.list(params),
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      if (params.page) searchParams.set('page', params.page.toString());
      if (params.limit) searchParams.set('limit', params.limit.toString());
      if (params.search) searchParams.set('search', params.search);
      if (params.status) searchParams.set('status', params.status);
      if (params.patientId) searchParams.set('patientId', params.patientId);
      if (params.doctorId) searchParams.set('doctorId', params.doctorId);
      if (params.serviceId) searchParams.set('serviceId', params.serviceId);
      if (params.startDate) searchParams.set('startDate', params.startDate);
      if (params.endDate) searchParams.set('endDate', params.endDate);
      if (params.priority) searchParams.set('priority', params.priority);

      const response = await apiClient.getPaginated<Visit>(
        `/visits?${searchParams.toString()}`,
      );
      // Map the response to match the expected structure
      return {
        data: response.data.data.items,
        pagination: response.data.data.pagination,
      };
    },
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

export function useVisit(id: string) {
  return useQuery({
    queryKey: VISITS_QUERY_KEYS.detail(id),
    queryFn: async () => {
      const response = await apiClient.get<Visit>(`/visits/${id}`);
      return response.data.data;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useCreateVisit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (visitData: CreateVisitRequest) => {
      const response = await apiClient.post<Visit>('/visits', visitData);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: VISITS_QUERY_KEYS.lists() });
    },
  });
}

export function useCreateWalkInVisit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (visitData: CreateWalkInVisitRequest) => {
      const response = await apiClient.post<Visit>('/visits', {
        ...visitData,
        visitType: 'walk_in',
      });
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: VISITS_QUERY_KEYS.lists() });
    },
  });
}

export function useUpdateVisit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      ...visitData
    }: UpdateVisitRequest & { id: string }) => {
      const response = await apiClient.patch<Visit>(`/visits/${id}`, visitData);
      return response.data.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: VISITS_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({
        queryKey: VISITS_QUERY_KEYS.detail(data.id),
      });
    },
  });
}

export function useDeleteVisit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/visits/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: VISITS_QUERY_KEYS.lists() });
    },
  });
}

export function useConfirmVisit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.patch<Visit>(`/visits/${id}`, {
        status: 'confirmed',
      });
      return response.data.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: VISITS_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({
        queryKey: VISITS_QUERY_KEYS.detail(data.id),
      });
    },
  });
}

export function useCompleteVisit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.patch<Visit>(`/visits/${id}`, {
        status: 'completed',
      });
      return response.data.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: VISITS_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({
        queryKey: VISITS_QUERY_KEYS.detail(data.id),
      });
    },
  });
}

export function useCancelVisit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.patch<Visit>(`/visits/${id}`, {
        status: 'cancelled',
      });
      return response.data.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: VISITS_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({
        queryKey: VISITS_QUERY_KEYS.detail(data.id),
      });
    },
  });
}

export function useConvertToVisit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      convertedByUserId,
    }: {
      id: string;
      convertedByUserId: string;
    }) => {
      const response = await apiClient.patch<Visit>(`/visits/${id}`, {
        convertedByUserId,
      });
      return response.data.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: VISITS_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({
        queryKey: VISITS_QUERY_KEYS.detail(data.id),
      });
    },
  });
}

export function useVisitsByType(
  visitType: string,
  params: VisitsQueryParams = {},
) {
  return useQuery({
    queryKey: [...VISITS_QUERY_KEYS.all, 'type', visitType, params],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      searchParams.set('visitType', visitType);
      if (params.page) searchParams.set('page', params.page.toString());
      if (params.limit) searchParams.set('limit', params.limit.toString());
      if (params.search) searchParams.set('search', params.search);
      if (params.status) searchParams.set('status', params.status);
      if (params.patientId) searchParams.set('patientId', params.patientId);
      if (params.doctorId) searchParams.set('doctorId', params.doctorId);
      if (params.serviceId) searchParams.set('serviceId', params.serviceId);
      if (params.startDate) searchParams.set('startDate', params.startDate);
      if (params.endDate) searchParams.set('endDate', params.endDate);
      if (params.priority) searchParams.set('priority', params.priority);

      const response = await apiClient.getPaginated<Visit>(
        `/visits?${searchParams.toString()}`,
      );
      // Map the response to match the expected structure
      return {
        data: response.data.data.items,
        pagination: response.data.data.pagination,
      };
    },
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

export function usePatientVisitHistory(
  patientId: string,
  params: VisitsQueryParams = {},
) {
  return useQuery({
    queryKey: [...VISITS_QUERY_KEYS.all, 'patient-history', patientId, params],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      if (params.page) searchParams.set('page', params.page.toString());
      if (params.limit) searchParams.set('limit', params.limit.toString());
      if (params.search) searchParams.set('search', params.search);
      if (params.status) searchParams.set('status', params.status);
      if (params.priority) searchParams.set('priority', params.priority);
      if (params.startDate) searchParams.set('startDate', params.startDate);
      if (params.endDate) searchParams.set('endDate', params.endDate);

      const response = await apiClient.getPaginated<Visit>(
        `/visits/patients/${patientId}/history?${searchParams.toString()}`,
      );

      // Map the response to match the expected structure
      return {
        data: response.data.data.items || [],
        pagination: response.data.data.pagination || {
          page: 1,
          limit: 10,
          total: 0,
          totalPages: 0,
        },
      };
    },
    enabled: !!patientId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}
