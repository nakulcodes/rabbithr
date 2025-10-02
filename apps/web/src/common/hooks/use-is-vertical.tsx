'use client';

import { useSettings } from '@/common/hooks/use-settings';

export function useIsVertical() {
  const { settings } = useSettings();

  const isVertical = settings.layout === 'vertical';
  return isVertical;
}
