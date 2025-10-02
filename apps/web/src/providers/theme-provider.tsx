'use client';

import { useEffect, useState } from 'react';

import type { ReactNode } from 'react';

import { useSettings } from '@/common/hooks/use-settings';
import { useThemeStore } from '@/stores/use-theme-store';

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const { settings } = useSettings();
  const initializeTheme = useThemeStore((state) => state.initializeTheme);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    // Mark as hydrated to prevent theme flashing
    setIsHydrated(true);

    // Rehydrate the store and initialize theme
    useThemeStore.persist.rehydrate();

    // Initialize theme after a small delay to ensure store is rehydrated
    const timer = setTimeout(() => {
      initializeTheme();
    }, 50);

    return () => clearTimeout(timer);
  }, [initializeTheme]);

  useEffect(() => {
    if (!isHydrated) return;

    const bodyElement = document.body;

    // Update class names in the <body> tag
    Array.from(bodyElement.classList)
      .filter(
        (className) =>
          className.startsWith('theme-') || className.startsWith('radius-'),
      )
      .forEach((className) => {
        bodyElement.classList.remove(className);
      });

    bodyElement.classList.add(`theme-${settings.theme}`);
    bodyElement.classList.add(`radius-${String(settings.radius)}`);
  }, [settings.theme, settings.radius, isHydrated]);

  return <>{children}</>;
}
