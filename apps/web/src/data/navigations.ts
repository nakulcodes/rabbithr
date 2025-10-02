import type { NavigationType } from '@template/shared/client';

export const navigationsData: NavigationType[] = [
  {
    title: 'Main',
    items: [
      {
        title: 'Dashboard',
        href: '/',
        iconName: 'House',
      },
    ],
  },
  {
    title: 'User Management',
    items: [
      {
        title: 'Users',
        href: '/users',
        iconName: 'Users',
        permissions: ['users:read'],
      },
      {
        title: 'Roles & Permissions',
        href: '/roles',
        iconName: 'Shield',
        permissions: ['roles:read'],
      },
    ],
  },
  {
    title: 'Hospital Management',
    items: [
      {
        title: 'Patients',
        href: '/patients',
        iconName: 'UserCheck',
        permissions: ['patients:read'],
      },
      {
        title: 'Visits',
        href: '/visits',
        iconName: 'Calendar',
        permissions: ['visits:read'],
      },
      {
        title: 'Queue Management',
        href: '/queue',
        iconName: 'Clock',
        permissions: ['queue:read'],
      },
    ],
  },
  {
    title: 'Clinical',
    items: [
      {
        title: 'Medical Records',
        href: '/records',
        iconName: 'FileText',
        permissions: ['patients:read'],
      },
      {
        title: 'Templates',
        href: '/templates',
        iconName: 'FileCheck',
        permissions: ['patients:read'],
      },
    ],
  },
  {
    title: 'Financial',
    items: [
      {
        title: 'Services',
        href: '/services',
        iconName: 'Stethoscope',
        permissions: ['services:read'],
      },
      {
        title: 'Billing',
        href: '/billing',
        iconName: 'Receipt',
        permissions: ['billing:read'],
      },
    ],
  },
  {
    title: 'Inventory',
    items: [
      {
        title: 'Inventory Management',
        href: '/inventory',
        iconName: 'Package',
        permissions: ['inventory:read'],
      },
    ],
  },
];
