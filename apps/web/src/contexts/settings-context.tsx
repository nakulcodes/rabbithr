'use client';

import { createContext, useCallback, useEffect, useState } from 'react';
import { useCookie } from 'react-use';

import type { LocaleType, SettingsType } from '@template/shared/client';
import type { ReactNode } from 'react';

export const defaultSettings: SettingsType = {
  theme: 'zinc',
  mode: 'system',
  radius: 0.5,
  layout: 'vertical',
  locale: 'en',
};

interface SettingsContextType {
  settings: SettingsType;
  updateSettings: (newSettings: SettingsType) => void;
  resetSettings: () => void;
}

export const SettingsContext = createContext<SettingsContextType | undefined>(
  undefined,
);

interface SettingsProviderProps {
  locale: LocaleType;
  children: ReactNode;
}

export function SettingsProvider({ locale, children }: SettingsProviderProps) {
  const [storedSettings, setStoredSettings, deleteStoredSettings] =
    useCookie('settings');
  const [settings, setSettings] = useState<SettingsType | null>(null);

  useEffect(() => {
    if (storedSettings) {
      try {
        setSettings(JSON.parse(storedSettings) as SettingsType);
      } catch {
        setSettings({ ...defaultSettings, locale });
      }
    } else {
      setSettings({ ...defaultSettings, locale });
    }
  }, [storedSettings, locale]);

  const updateSettings = useCallback(
    (newSettings: SettingsType) => {
      setStoredSettings(JSON.stringify(newSettings));
      setSettings(newSettings);
    },
    [setStoredSettings],
  );

  const resetSettings = useCallback(() => {
    deleteStoredSettings();
    setSettings(defaultSettings);
  }, [deleteStoredSettings]);

  // Render children only when settings are ready
  if (!settings) {
    return null;
  }

  return (
    <SettingsContext.Provider
      value={{ settings, updateSettings, resetSettings }}
    >
      {children}
    </SettingsContext.Provider>
  );
}
