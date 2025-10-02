'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';

export interface Country {
  id: number;
  name: string;
  iso2: string; // ISO 2-letter country code
  createdAt: string;
  updatedAt: string;
}

export interface CountriesQueryParams {
  search?: string;
}

const COUNTRIES_QUERY_KEYS = {
  all: ['countries'] as const,
  lists: () => [...COUNTRIES_QUERY_KEYS.all, 'list'] as const,
  list: (params: CountriesQueryParams) =>
    [...COUNTRIES_QUERY_KEYS.lists(), params] as const,
};

export function useCountries(params: CountriesQueryParams = {}) {
  return useQuery({
    queryKey: COUNTRIES_QUERY_KEYS.list(params),
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      if (params.search) searchParams.set('search', params.search);

      const response = await apiClient.get<Country[]>(
        `/countries?${searchParams.toString()}`,
      );
      return response.data.data;
    },
    staleTime: 1000 * 60 * 10, // 10 minutes - countries don't change often
    gcTime: 1000 * 60 * 30, // 30 minutes cache time
  });
}

// Hook for searching countries
export function useCountriesSearch(search: string) {
  return useQuery({
    queryKey: [...COUNTRIES_QUERY_KEYS.list({ search }), 'search'],
    queryFn: async () => {
      if (!search.trim()) return [];

      const searchParams = new URLSearchParams({
        search: search.trim(),
      });

      const response = await apiClient.get<Country[]>(
        `/countries?${searchParams.toString()}`,
      );
      return response.data.data;
    },
    enabled: !!search.trim(),
    staleTime: 1000 * 60 * 5, // 5 minutes for search results
  });
}
