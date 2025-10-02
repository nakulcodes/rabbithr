import type { LocaleType } from '@template/shared/client';
import type { ReactNode } from 'react';

import { SettingsProvider } from '@/contexts/settings-context';
import { AuthProvider } from '@/modules/auth';
import { SidebarProvider } from '@/components/ui/sidebar';
import { ModeProvider } from './mode-provider';
import { ThemeProvider } from './theme-provider';
import { QueryProvider } from './query-provider';

export function Providers({
  locale,
  children,
}: Readonly<{
  locale: LocaleType;
  children: ReactNode;
}>) {
  return (
    <QueryProvider>
      <AuthProvider>
        <SettingsProvider locale={locale}>
          <ModeProvider>
            <ThemeProvider>
              <SidebarProvider>{children}</SidebarProvider>
            </ThemeProvider>
          </ModeProvider>
        </SettingsProvider>
      </AuthProvider>
    </QueryProvider>
  );
}
