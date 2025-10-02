'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import { getAuthToken } from '../utils/auth';
import { apiClient } from '@/lib/api';
import type { AuthProfile } from '@template/shared/client';

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const loadAuthFromCookies = useAuthStore(
    (state) => state.loadAuthFromCookies,
  );
  const setAuth = useAuthStore((state) => state.setAuth);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const setLoading = useAuthStore((state) => state.setLoading);

  useEffect(() => {
    // Load auth data from cookies on app initialization
    loadAuthFromCookies();

    // Validate session if token exists
    const validateSession = async () => {
      const token = getAuthToken();
      // Validating session

      if (token) {
        setLoading(true);
        try {
          // Try to get current user to validate token
          // Fetching user data
          const response = await apiClient.get<AuthProfile>('/auth/me');
          const user = response.data.data;
          // User data received

          // Update auth store with validated data
          setAuth({ token, user });
        } catch {
          // Session validation failed
          // Clear invalid session
          clearAuth();
        } finally {
          setLoading(false);
        }
      }
    };

    validateSession();
  }, [loadAuthFromCookies, setAuth, clearAuth, setLoading]);

  return <>{children}</>;
}
