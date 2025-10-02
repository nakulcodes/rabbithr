import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import type {
  Patient,
  CreatePatientRequest,
  UpdatePatientRequest,
  ReferralStats,
} from '@template/shared/client';

export type { Patient } from '@template/shared/client';

// Re-export types from shared package for convenience
export type {
  CreatePatientRequest,
  UpdatePatientRequest,
  PatientsListResponse,
} from '@template/shared/client';

export interface PatientsQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
  gender?: string;
}

const PATIENTS_QUERY_KEYS = {
  all: ['patients'] as const,
  lists: () => [...PATIENTS_QUERY_KEYS.all, 'list'] as const,
  list: (params: PatientsQueryParams) =>
    [...PATIENTS_QUERY_KEYS.lists(), params] as const,
  details: () => [...PATIENTS_QUERY_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...PATIENTS_QUERY_KEYS.details(), id] as const,
  referralStats: (id: string) =>
    [...PATIENTS_QUERY_KEYS.all, 'referral-stats', id] as const,
};

export function usePatients(params: PatientsQueryParams = {}) {
  return useQuery({
    queryKey: PATIENTS_QUERY_KEYS.list(params),
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      if (params.page) searchParams.set('page', params.page.toString());
      if (params.limit) searchParams.set('limit', params.limit.toString());
      if (params.search) searchParams.set('search', params.search);
      if (params.isActive !== undefined)
        searchParams.set('isActive', params.isActive.toString());
      if (params.gender) searchParams.set('gender', params.gender);

      const response = await apiClient.getPaginated<Patient>(
        `/patients?${searchParams.toString()}`,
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

export function usePatient(id: string) {
  return useQuery({
    queryKey: PATIENTS_QUERY_KEYS.detail(id),
    queryFn: async () => {
      const response = await apiClient.get<Patient>(`/patients/${id}`);
      return response.data.data;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useCreatePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (patientData: CreatePatientRequest) => {
      const response = await apiClient.post<Patient>('/patients', patientData);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PATIENTS_QUERY_KEYS.lists() });
    },
  });
}

export function useUpdatePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      ...patientData
    }: UpdatePatientRequest & { id: string }) => {
      const response = await apiClient.patch<Patient>(
        `/patients/${id}`,
        patientData,
      );
      return response.data.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: PATIENTS_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({
        queryKey: PATIENTS_QUERY_KEYS.detail(data.id),
      });
    },
  });
}

export function useDeletePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/patients/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PATIENTS_QUERY_KEYS.lists() });
    },
  });
}

export function useActivatePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.patch<Patient>(`/patients/${id}`, {
        isActive: true,
      });
      return response.data.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: PATIENTS_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({
        queryKey: PATIENTS_QUERY_KEYS.detail(data.id),
      });
    },
  });
}

export function useDeactivatePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.patch<Patient>(`/patients/${id}`, {
        isActive: false,
      });
      return response.data.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: PATIENTS_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({
        queryKey: PATIENTS_QUERY_KEYS.detail(data.id),
      });
    },
  });
}

// Re-export referral types from shared package
export type { ReferralTracking, ReferralStats } from '@template/shared/client';

export function usePatientReferralStats(patientId: string) {
  return useQuery({
    queryKey: PATIENTS_QUERY_KEYS.referralStats(patientId),
    queryFn: async () => {
      const response = await apiClient.get<ReferralStats>(
        `/patients/${patientId}/referral-stats`,
      );
      return response.data.data;
    },
    enabled: !!patientId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}
