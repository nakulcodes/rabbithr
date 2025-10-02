export const BRAND = {
  name: 'Saraswati Eye Care Center',
  shortName: 'SECC',
  tagline: 'Comprehensive Eye Care Solutions',
  description:
    'Advanced eye care management system for comprehensive patient care',
  domain: 'saraswatieyecare.com',
  email: 'info@saraswatieyecare.com',
  phone: '+91 123 456 7890',
  address: 'Your Address Here',
} as const;

export const APP = {
  name: BRAND.name,
  version: '1.0.0',
  defaultTitle: `${BRAND.name} - ${BRAND.tagline}`,
} as const;

export const THEME = {
  // Primary theme color - #1a1a1a (black)
  primary: {
    hex: '#1a1a1a',
    hsl: '0 0% 10%',
    rgb: '26 26 26',
  },
  // Clean neutral colors for UI elements like hovers
  accent: {
    hsl: '0 0% 95%', // Clean light gray for hovers (light theme)
    hslDark: '0 0% 18%', // Clean dark gray for hovers (dark theme)
  },
  accentForeground: {
    hsl: '0 0% 20%', // Clean dark text (light theme)
    hslDark: '0 0% 95%', // Clean light text (dark theme)
  },
  ring: {
    hsl: '0 0% 10%', // Same as primary for focus rings
  },
  // Sidebar specific colors (clean neutral grays)
  sidebar: {
    background: {
      hsl: '0 0% 6%', // Clean dark background
    },
    foreground: {
      hsl: '0 0% 92%', // High contrast light text
    },
    accent: {
      hsl: '0 0% 12%', // Clean hover state
    },
    accentForeground: {
      hsl: '0 0% 98%', // Pure white text for selected items
    },
    border: {
      hsl: '0 0% 18%', // Clean borders
    },
    primary: {
      hsl: '0 0% 20%', // Clean focus/primary state
    },
    ring: {
      hsl: '0 0% 50%', // Neutral focus ring
    },
  },
} as const;

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  DASHBOARD: '/',
  PATIENTS: '/patients',
  VISITS: '/visits',
  QUEUE: '/queue',
  SERVICES: '/services',
  USERS: '/users',
  ROLES: '/roles',
} as const;
