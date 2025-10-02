'use client';

import { useAuthStore } from '@/stores/auth-store';
import { toast } from 'sonner';

export function useAuth() {
  const {
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    login: loginAction,
    logout: logoutAction,
    refreshToken,
    clearError,
  } = useAuthStore();

  // Wrap login with toast notifications
  const login = async (credentials: { email: string; password: string }) => {
    try {
      await loginAction(credentials);
      toast.success('Welcome back!', {
        description: 'You have successfully signed in to your account.',
      });
    } catch (error: any) {
      toast.error('Sign in failed', {
        description: error.message || 'Login failed',
      });
      throw error;
    }
  };

  // Wrap logout with toast notifications
  const logout = async () => {
    try {
      await logoutAction();
      toast.info('Signed out', {
        description: 'You have been successfully signed out.',
      });
    } catch {
      // Even if logout fails, still show success message since local auth is cleared
      toast.info('Signed out', {
        description: 'You have been successfully signed out.',
      });
    }
  };

  return {
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    login,
    logout,
    refreshToken,
    clearError,
    // Aliases for compatibility
    isLoginPending: isLoading,
  };
}
