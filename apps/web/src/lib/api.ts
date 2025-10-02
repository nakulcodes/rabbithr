import axios, { AxiosError, AxiosResponse } from 'axios';
import type {
  ApiOkResponse,
  ApiErrorResponse,
  ApiPaginatedResponse,
} from '@template/shared/client';

// Base API configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5002';
const API_PREFIX = process.env.NEXT_PUBLIC_API_PREFIX || '/api/v1';

// Create axios instance
export const api = axios.create({
  baseURL: `${API_BASE_URL}${API_PREFIX}`,
  timeout: 10000,
  withCredentials: true, // Important: Send cookies with requests
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor (cookies are sent automatically with withCredentials: true)
api.interceptors.request.use(
  (config) => {
    // For session-based auth, cookies are sent automatically
    // No need to manually add Authorization header
    return config;
  },
  (error) => {
    // Request error
    return Promise.reject(error);
  },
);

// Response interceptor to handle auth errors (session-based)
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as any;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Dynamically import the auth store to avoid circular dependency
        const { useAuthStore } = await import('../stores/auth-store');

        // Attempt to refresh token (the backend handles session refresh)
        await useAuthStore.getState().refreshToken();

        // Retry the original request (cookies are sent automatically)
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed, clear auth and redirect to login
        const { useAuthStore } = await import('../stores/auth-store');
        useAuthStore.getState().clearAuth();

        if (
          typeof window !== 'undefined' &&
          !window.location.pathname.includes('/login')
        ) {
          window.location.href = '/login';
        }

        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

// Use API response types from shared package
export type ApiResponse<T = unknown> = ApiOkResponse<T>;
export type ApiPaginatedResponseType<T = unknown> = ApiPaginatedResponse<T>;
export type ApiError = ApiErrorResponse;

// Generic API methods
export const apiClient = {
  // Regular API methods (return single items)
  get: <T>(url: string, params?: any): Promise<AxiosResponse<ApiResponse<T>>> =>
    api.get(url, { params }),

  post: <T>(url: string, data?: any): Promise<AxiosResponse<ApiResponse<T>>> =>
    api.post(url, data),

  put: <T>(url: string, data?: any): Promise<AxiosResponse<ApiResponse<T>>> =>
    api.put(url, data),

  patch: <T>(url: string, data?: any): Promise<AxiosResponse<ApiResponse<T>>> =>
    api.patch(url, data),

  delete: <T>(url: string): Promise<AxiosResponse<ApiResponse<T>>> =>
    api.delete(url),

  // Paginated API methods (return paginated responses)
  getPaginated: <T>(
    url: string,
    params?: any,
  ): Promise<AxiosResponse<ApiPaginatedResponseType<T>>> =>
    api.get(url, { params }),

  postPaginated: <T>(
    url: string,
    data?: any,
  ): Promise<AxiosResponse<ApiPaginatedResponseType<T>>> => api.post(url, data),

  putPaginated: <T>(
    url: string,
    data?: any,
  ): Promise<AxiosResponse<ApiPaginatedResponseType<T>>> => api.put(url, data),

  patchPaginated: <T>(
    url: string,
    data?: any,
  ): Promise<AxiosResponse<ApiPaginatedResponseType<T>>> =>
    api.patch(url, data),

  deletePaginated: <T>(
    url: string,
  ): Promise<AxiosResponse<ApiPaginatedResponseType<T>>> => api.delete(url),
};
