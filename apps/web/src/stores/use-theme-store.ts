'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { THEME } from '@/lib/constants';
import { updateThemeColor, updateSidebarStyle } from '@/lib/theme-utils';

export type SidebarStyle = 'dark' | 'light' | 'colored';

interface ThemeState {
  // Current theme settings
  primaryColor: string;
  sidebarStyle: SidebarStyle;

  // Actions
  setPrimaryColor: (color: string) => void;
  setSidebarStyle: (style: SidebarStyle) => void;
  resetToDefault: () => void;

  // Initialization
  initializeTheme: () => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      // Default values
      primaryColor: THEME.primary.hex,
      sidebarStyle: 'dark',

      // Actions
      setPrimaryColor: (color: string) => {
        set({ primaryColor: color });
        // Apply the theme immediately only if in browser
        if (typeof window !== 'undefined') {
          updateThemeColor(color);
        }
      },

      setSidebarStyle: (style: SidebarStyle) => {
        set({ sidebarStyle: style });
        // Apply the sidebar style immediately only if in browser
        if (typeof window !== 'undefined') {
          const state = get();
          updateSidebarStyle(style, state.primaryColor);
        }
      },

      resetToDefault: () => {
        const defaultColor = THEME.primary.hex;
        const defaultSidebarStyle: SidebarStyle = 'dark';

        set({
          primaryColor: defaultColor,
          sidebarStyle: defaultSidebarStyle,
        });

        // Apply the default theme immediately only if in browser
        if (typeof window !== 'undefined') {
          updateThemeColor(defaultColor);
          updateSidebarStyle(defaultSidebarStyle, defaultColor);
        }
      },

      initializeTheme: () => {
        // Only initialize if we're in the browser
        if (typeof window === 'undefined') return;

        const state = get();
        // Use requestAnimationFrame to ensure DOM is ready
        requestAnimationFrame(() => {
          updateThemeColor(state.primaryColor);
          updateSidebarStyle(state.sidebarStyle, state.primaryColor);
        });
      },
    }),
    {
      name: 'theme-storage',
      // Only persist the theme settings, not the actions
      partialize: (state) => ({
        primaryColor: state.primaryColor,
        sidebarStyle: state.sidebarStyle,
      }),
      // Skip hydration issues in SSR
      skipHydration: true,
    },
  ),
);
