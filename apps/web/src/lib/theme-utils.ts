import { THEME } from './constants';

/**
 * Utility functions for theme management
 */

export function hexToHsl(hex: string): string {
  // Convert hex to RGB
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;

  // Find the minimum and maximum values
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const diff = max - min;

  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (diff !== 0) {
    s = l > 0.5 ? diff / (2 - max - min) : diff / (max + min);

    switch (max) {
      case r:
        h = (g - b) / diff + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / diff + 2;
        break;
      case b:
        h = (r - g) / diff + 4;
        break;
    }
    h /= 6;
  }

  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

export function updateThemeColor(hexColor: string): void {
  const hsl = hexToHsl(hexColor);
  const root = document.documentElement;

  // Update primary color
  root.style.setProperty('--primary', hsl);
  root.style.setProperty('--ring', hsl);

  // For accent colors, use clean neutrals to avoid color tinting issues
  const lightness = parseInt(hsl.split(' ')[2]);
  if (lightness < 20) {
    // For very dark colors like black, use clean neutral accents
    root.style.setProperty('--accent', '0 0% 18%');
    root.style.setProperty('--accent-foreground', '0 0% 95%');
  } else {
    // For other colors, still use neutrals but lighter
    root.style.setProperty('--accent', '0 0% 95%');
    root.style.setProperty('--accent-foreground', '0 0% 20%');
  }

  // Update sidebar colors with darker, more sophisticated tones
  updateSidebarColors(hexColor);
}

export function updateSidebarColors(hexColor: string): void {
  const root = document.documentElement;
  const hsl = hexToHsl(hexColor);
  const [h, s] = hsl.split(' ');
  const lightness = parseInt(hsl.split(' ')[2]);

  // For very dark colors (like black), create a clean dark sidebar
  if (lightness < 20) {
    // Pure neutral dark background
    root.style.setProperty('--sidebar-background', '0 0% 6%');
    // High contrast light text
    root.style.setProperty('--sidebar-foreground', '0 0% 92%');
    // Clean hover state - pure neutral gray
    root.style.setProperty('--sidebar-accent', '0 0% 12%');
    // Selected items - pure white text
    root.style.setProperty('--sidebar-accent-foreground', '0 0% 98%');
    // Clean borders
    root.style.setProperty('--sidebar-border', '0 0% 18%');
  } else {
    // For lighter colors, use color-based sidebar
    const sidebarBg = `${h} ${Math.max(10, parseInt(s) - 8)}% 12%`;
    root.style.setProperty('--sidebar-background', sidebarBg);

    const sidebarText = `${h} 8% 85%`;
    root.style.setProperty('--sidebar-foreground', sidebarText);

    const sidebarAccent = `${h} ${Math.max(15, parseInt(s) - 3)}% 20%`;
    root.style.setProperty('--sidebar-accent', sidebarAccent);

    const sidebarAccentText = `${h} 10% 95%`;
    root.style.setProperty('--sidebar-accent-foreground', sidebarAccentText);

    const sidebarBorder = `${h} 15% 18%`;
    root.style.setProperty('--sidebar-border', sidebarBorder);
  }

  // For dark colors, use clean focus states, otherwise use the theme color
  if (lightness < 20) {
    root.style.setProperty('--sidebar-ring', '0 0% 50%');
    root.style.setProperty('--sidebar-primary', '0 0% 20%');
    root.style.setProperty('--sidebar-primary-foreground', '0 0% 98%');
  } else {
    root.style.setProperty('--sidebar-ring', hsl);
    root.style.setProperty('--sidebar-primary', hsl);
    root.style.setProperty('--sidebar-primary-foreground', '0 0% 98%');
  }
}

/**
 * Get current theme colors
 */
export function getCurrentTheme() {
  return THEME;
}

/**
 * Apply the default theme from constants
 */
export function applyDefaultTheme(): void {
  updateThemeColor(THEME.primary.hex);
}

/**
 * Update only sidebar colors while keeping main theme
 * @param style - The sidebar style to apply
 * @param primaryColor - Optional primary color to use, defaults to theme constant
 */
export function updateSidebarStyle(
  style: 'dark' | 'light' | 'colored',
  primaryColor?: string,
): void {
  const root = document.documentElement;
  const colorToUse = primaryColor || THEME.primary.hex;
  const primaryHsl = primaryColor ? hexToHsl(primaryColor) : THEME.primary.hsl;

  switch (style) {
    case 'dark':
      updateSidebarColors(colorToUse);
      break;
    case 'light':
      root.style.setProperty('--sidebar-background', '0 0% 100%');
      root.style.setProperty('--sidebar-foreground', '240 10% 3.9%');
      root.style.setProperty('--sidebar-accent', '240 4.8% 95.9%');
      root.style.setProperty('--sidebar-accent-foreground', '240 5.9% 10%');
      root.style.setProperty('--sidebar-border', '240 5.9% 90%');
      break;
    case 'colored':
      // Use primary color as sidebar background
      root.style.setProperty('--sidebar-background', primaryHsl);
      root.style.setProperty('--sidebar-foreground', '0 0% 98%');
      root.style.setProperty('--sidebar-accent', `264 35% 60%`);
      root.style.setProperty('--sidebar-accent-foreground', '0 0% 100%');
      root.style.setProperty('--sidebar-border', `264 20% 45%`);
      break;
  }
}
