import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import type {
  Service,
  CreateServiceRequest,
  UpdateServiceRequest,
  ServicesListResponse,
  ServicesQueryParams,
  ServiceCategory,
} from '@template/shared/client';

// Re-export types for convenience
export type {
  Service,
  CreateServiceRequest,
  UpdateServiceRequest,
  ServicesListResponse,
  ServicesQueryParams,
  ServiceCategory,
};

const SERVICES_QUERY_KEYS = {
  all: ['services'] as const,
  lists: () => [...SERVICES_QUERY_KEYS.all, 'list'] as const,
  list: (params: ServicesQueryParams) =>
    [...SERVICES_QUERY_KEYS.lists(), params] as const,
  details: () => [...SERVICES_QUERY_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...SERVICES_QUERY_KEYS.details(), id] as const,
};

export function useServices(params: ServicesQueryParams = {}) {
  return useQuery({
    queryKey: SERVICES_QUERY_KEYS.list(params),
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      if (params.page) searchParams.set('page', params.page.toString());
      if (params.limit) searchParams.set('limit', params.limit.toString());
      if (params.search) searchParams.set('search', params.search);
      if (params.category) searchParams.set('category', params.category);
      if (params.isActive !== undefined)
        searchParams.set('isActive', params.isActive.toString());
      if (params.assignedUserId)
        searchParams.set('assignedUserId', params.assignedUserId);

      const response = await apiClient.getPaginated<Service>(
        `/services?${searchParams.toString()}`,
      );

      // Map the response to match the expected structure
      return {
        data: response.data.data.items,
        pagination: response.data.data.pagination,
      };
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useService(id: string) {
  return useQuery({
    queryKey: SERVICES_QUERY_KEYS.detail(id),
    queryFn: async () => {
      const response = await apiClient.get<Service>(`/services/${id}`);
      return response.data.data;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useCreateService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (serviceData: CreateServiceRequest) => {
      const response = await apiClient.post<Service>('/services', serviceData);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SERVICES_QUERY_KEYS.lists() });
    },
  });
}

export function useUpdateService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      ...serviceData
    }: UpdateServiceRequest & { id: string }) => {
      const response = await apiClient.patch<Service>(
        `/services/${id}`,
        serviceData,
      );
      return response.data.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: SERVICES_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({
        queryKey: SERVICES_QUERY_KEYS.detail(data.id),
      });
    },
  });
}

export function useDeleteService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/services/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SERVICES_QUERY_KEYS.lists() });
    },
  });
}

export function useActivateService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.patch<Service>(`/services/${id}`, {
        isActive: true,
      });
      return response.data.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: SERVICES_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({
        queryKey: SERVICES_QUERY_KEYS.detail(data.id),
      });
    },
  });
}

export function useDeactivateService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.patch<Service>(`/services/${id}`, {
        isActive: false,
      });
      return response.data.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: SERVICES_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({
        queryKey: SERVICES_QUERY_KEYS.detail(data.id),
      });
    },
  });
}
