import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import {
  setAuth,
  getAuthToken,
  clearAuth,
  isAuthenticated,
  getAuthUser,
} from '@/modules/auth';
import { apiClient } from '@/lib/api';
import type { AuthProfile } from '@template/shared/client';

interface AuthState {
  user: AuthProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

interface AuthActions {
  // Auth actions
  login: (credentials: { email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  loadAuthFromCookies: () => void;
  clearError: () => void;

  // Internal actions
  setAuth: (data: {
    token: string;
    refreshToken?: string;
    user: AuthProfile;
  }) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearAuth: () => void;
}

type AuthStore = AuthState & AuthActions;

export const useAuthStore = create<AuthStore>()(
  devtools(
    (set, get) => ({
      // Initial state
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // Load auth data from cookies on initialization
      loadAuthFromCookies: () => {
        const token = getAuthToken();
        const user = getAuthUser();
        const authenticated = isAuthenticated();

        set({
          token,
          user,
          isAuthenticated: authenticated,
        });
      },

      // Set authentication data
      setAuth: ({ token, refreshToken, user }) => {
        setAuth({ token, refreshToken, user });
        set({
          token,
          user,
          isAuthenticated: true,
          error: null,
        });
      },

      // Clear authentication data
      clearAuth: () => {
        clearAuth();
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null,
        });
      },

      // Login action
      login: async (credentials) => {
        // Login attempt
        set({ isLoading: true, error: null });

        try {
          const response = await apiClient.post<{
            token: string;
            user: AuthProfile;
          }>('/auth/login', credentials);

          // Backend returns data, not payload
          const { token, user } = response.data.data;
          // Extracted token and user

          // Set auth data in store and cookies
          get().setAuth({ token, user });
          // Auth data saved to cookies and store
        } catch (error: any) {
          // Login error
          const message = error.response?.data?.message || 'Login failed';
          set({ error: message, isAuthenticated: false });
          throw new Error(message);
        } finally {
          set({ isLoading: false });
        }
      },

      // Logout action
      logout: async () => {
        set({ isLoading: true });

        try {
          // Call backend logout endpoint
          await apiClient.post('/auth/logout');
        } catch {
          // Even if backend call fails, clear local auth
          // Logout error - still clear local auth
        } finally {
          get().clearAuth();
          set({ isLoading: false });
        }
      },

      // Refresh token action
      refreshToken: async () => {
        try {
          const response = await apiClient.post<{
            token: string;
            user: AuthProfile;
          }>('/auth/refresh');
          const { token, user } = response.data.data;

          get().setAuth({ token, user });
        } catch {
          // If refresh fails, clear auth
          get().clearAuth();
          throw new Error('Token refresh failed');
        }
      },

      // Utility actions
      setLoading: (loading) => set({ isLoading: loading }),
      setError: (error) => set({ error }),
      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-store',
    },
  ),
);
