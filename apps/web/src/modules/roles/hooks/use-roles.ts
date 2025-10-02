'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import type { CreateRoleRequest, UpdateRoleRequest } from '@template/shared';

// Define local types for frontend usage
export interface Role {
  id: string;
  name: string;
  displayName: string;
  description: string;
  permissions: string[];
  isActive: boolean;
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RolesQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
}

export interface RolesListResponse {
  data: Role[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Re-export shared types
export type { CreateRoleRequest, UpdateRoleRequest };

const ROLES_QUERY_KEYS = {
  all: ['roles'] as const,
  lists: () => [...ROLES_QUERY_KEYS.all, 'list'] as const,
  list: (params: RolesQueryParams) =>
    [...ROLES_QUERY_KEYS.lists(), params] as const,
  details: () => [...ROLES_QUERY_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...ROLES_QUERY_KEYS.details(), id] as const,
};

export function useRoles(params: RolesQueryParams = {}) {
  return useQuery({
    queryKey: ROLES_QUERY_KEYS.list(params),
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      if (params.page) searchParams.set('page', params.page.toString());
      if (params.limit) searchParams.set('limit', params.limit.toString());
      if (params.search) searchParams.set('search', params.search);
      if (params.isActive !== undefined)
        searchParams.set('isActive', params.isActive.toString());

      const response = await apiClient.getPaginated<Role>(
        `/roles?${searchParams.toString()}`,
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

export function useRole(id: string) {
  return useQuery({
    queryKey: ROLES_QUERY_KEYS.detail(id),
    queryFn: async () => {
      const response = await apiClient.get<Role>(`/roles/${id}`);
      return response.data.data;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useCreateRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (roleData: CreateRoleRequest) => {
      const response = await apiClient.post<Role>('/roles', roleData);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ROLES_QUERY_KEYS.lists() });
    },
  });
}

export function useUpdateRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      ...roleData
    }: UpdateRoleRequest & { id: string }) => {
      const response = await apiClient.patch<Role>(`/roles/${id}`, roleData);
      return response.data.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ROLES_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({
        queryKey: ROLES_QUERY_KEYS.detail(data.id),
      });
    },
  });
}

export function useDeleteRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.delete(`/roles/${id}`);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ROLES_QUERY_KEYS.lists() });
    },
  });
}
