/**
 * Centralized Permission System
 * Single source of truth for all permissions in the application
 */

// Core permission actions
export const PERMISSION_ACTIONS = {
  CREATE: 'create',
  READ: 'read',
  UPDATE: 'update',
  DELETE: 'delete',
  SEARCH: 'search', // For limited access (dropdowns, selections)
  ADMIN: 'admin', // For administrative operations
} as const;

// Core resources
export const PERMISSION_RESOURCES = {
  USERS: 'users',
  ROLES: 'roles',
  PATIENTS: 'patients',
  VISITS: 'visits',
  SERVICES: 'services',
  QUEUE: 'queue',
  DEPARTMENTS: 'departments',
  INVENTORY: 'inventory',
  BILLING: 'billing',
  REPORTS: 'reports',
  SYSTEM: 'system',
} as const;

// Type definitions
export type PermissionAction = (typeof PERMISSION_ACTIONS)[keyof typeof PERMISSION_ACTIONS];
export type PermissionResource = (typeof PERMISSION_RESOURCES)[keyof typeof PERMISSION_RESOURCES];
export type PermissionString = `${PermissionResource}:${PermissionAction}`;

// All available permissions
export const PERMISSIONS = {
  // User Management
  USERS_CREATE: 'users:create' as const,
  USERS_READ: 'users:read' as const,
  USERS_UPDATE: 'users:update' as const,
  USERS_DELETE: 'users:delete' as const,
  USERS_SEARCH: 'users:search' as const,

  // Role Management
  ROLES_CREATE: 'roles:create' as const,
  ROLES_READ: 'roles:read' as const,
  ROLES_UPDATE: 'roles:update' as const,
  ROLES_DELETE: 'roles:delete' as const,
  ROLES_SEARCH: 'roles:search' as const,

  // Patient Management
  PATIENTS_CREATE: 'patients:create' as const,
  PATIENTS_READ: 'patients:read' as const,
  PATIENTS_UPDATE: 'patients:update' as const,
  PATIENTS_DELETE: 'patients:delete' as const,
  PATIENTS_SEARCH: 'patients:search' as const,

  // Visit Management
  VISITS_CREATE: 'visits:create' as const,
  VISITS_READ: 'visits:read' as const,
  VISITS_UPDATE: 'visits:update' as const,
  VISITS_DELETE: 'visits:delete' as const,
  VISITS_SEARCH: 'visits:search' as const,

  // Service Management
  SERVICES_CREATE: 'services:create' as const,
  SERVICES_READ: 'services:read' as const,
  SERVICES_UPDATE: 'services:update' as const,
  SERVICES_DELETE: 'services:delete' as const,
  SERVICES_SEARCH: 'services:search' as const,

  // Queue Management
  QUEUE_CREATE: 'queue:create' as const,
  QUEUE_READ: 'queue:read' as const,
  QUEUE_UPDATE: 'queue:update' as const,
  QUEUE_DELETE: 'queue:delete' as const,
  QUEUE_SEARCH: 'queue:search' as const,
  QUEUE_ADMIN: 'queue:admin' as const,

  // Department Management
  DEPARTMENTS_CREATE: 'departments:create' as const,
  DEPARTMENTS_READ: 'departments:read' as const,
  DEPARTMENTS_UPDATE: 'departments:update' as const,
  DEPARTMENTS_DELETE: 'departments:delete' as const,
  DEPARTMENTS_SEARCH: 'departments:search' as const,

  // Inventory Management
  INVENTORY_CREATE: 'inventory:create' as const,
  INVENTORY_READ: 'inventory:read' as const,
  INVENTORY_UPDATE: 'inventory:update' as const,
  INVENTORY_DELETE: 'inventory:delete' as const,
  INVENTORY_SEARCH: 'inventory:search' as const,

  // Billing Management
  BILLING_CREATE: 'billing:create' as const,
  BILLING_READ: 'billing:read' as const,
  BILLING_UPDATE: 'billing:update' as const,
  BILLING_DELETE: 'billing:delete' as const,
  BILLING_SEARCH: 'billing:search' as const,

  // Reports
  REPORTS_READ: 'reports:read' as const,
  REPORTS_CREATE: 'reports:create' as const,

  // System
  SYSTEM_READ: 'system:read' as const,
  SYSTEM_UPDATE: 'system:update' as const,
} as const;

// Get all permissions as array
export const getAllPermissions = (): PermissionString[] => {
  return Object.values(PERMISSIONS);
};

// Get permissions by resource
export const getPermissionsByResource = (resource: PermissionResource): PermissionString[] => {
  return getAllPermissions().filter((permission) => permission.startsWith(`${resource}:`));
};

// Check if permission is valid
export const isValidPermission = (permission: string): permission is PermissionString => {
  return getAllPermissions().includes(permission as PermissionString);
};

// Parse permission into resource and action
export const parsePermission = (
  permission: PermissionString,
): { resource: PermissionResource; action: PermissionAction } => {
  const [resource, action] = permission.split(':') as [PermissionResource, PermissionAction];
  return { resource, action };
};

// Build permission from resource and action
export const buildPermission = (
  resource: PermissionResource,
  action: PermissionAction,
): PermissionString => {
  return `${resource}:${action}` as PermissionString;
};

// Permission categories for UI
export const PERMISSION_CATEGORIES = [
  {
    name: 'User & Role Management',
    permissions: [
      {
        key: PERMISSIONS.USERS_READ,
        label: 'View Users',
        description: 'View user profiles and information',
      },
      { key: PERMISSIONS.USERS_CREATE, label: 'Create Users', description: 'Register new users' },
      {
        key: PERMISSIONS.USERS_UPDATE,
        label: 'Update Users',
        description: 'Edit user information',
      },
      {
        key: PERMISSIONS.USERS_DELETE,
        label: 'Delete Users',
        description: 'Remove users from system',
      },
      {
        key: PERMISSIONS.USERS_SEARCH,
        label: 'Search Users',
        description: 'Search users for assignments',
      },
      {
        key: PERMISSIONS.ROLES_READ,
        label: 'View Roles',
        description: 'View roles and permissions',
      },
      { key: PERMISSIONS.ROLES_CREATE, label: 'Create Roles', description: 'Create new roles' },
      {
        key: PERMISSIONS.ROLES_UPDATE,
        label: 'Update Roles',
        description: 'Modify role permissions',
      },
      { key: PERMISSIONS.ROLES_DELETE, label: 'Delete Roles', description: 'Remove roles' },
      {
        key: PERMISSIONS.ROLES_SEARCH,
        label: 'Search Roles',
        description: 'Search roles for assignments',
      },
    ],
  },
  {
    name: 'Patient Management',
    permissions: [
      {
        key: PERMISSIONS.PATIENTS_READ,
        label: 'View Patients',
        description: 'Access patient records',
      },
      {
        key: PERMISSIONS.PATIENTS_CREATE,
        label: 'Register Patients',
        description: 'Add new patients',
      },
      {
        key: PERMISSIONS.PATIENTS_UPDATE,
        label: 'Update Patients',
        description: 'Edit patient information',
      },
      {
        key: PERMISSIONS.PATIENTS_DELETE,
        label: 'Delete Patients',
        description: 'Remove patient records',
      },
      {
        key: PERMISSIONS.PATIENTS_SEARCH,
        label: 'Search Patients',
        description: 'Search patients for visits/appointments',
      },
    ],
  },
  {
    name: 'Visit & Queue Management',
    permissions: [
      { key: PERMISSIONS.VISITS_READ, label: 'View Visits', description: 'Access visit records' },
      {
        key: PERMISSIONS.VISITS_CREATE,
        label: 'Create Visits',
        description: 'Schedule new visits',
      },
      {
        key: PERMISSIONS.VISITS_UPDATE,
        label: 'Update Visits',
        description: 'Modify visit details',
      },
      { key: PERMISSIONS.VISITS_DELETE, label: 'Delete Visits', description: 'Cancel visits' },
      { key: PERMISSIONS.VISITS_SEARCH, label: 'Search Visits', description: 'Search visits' },
      { key: PERMISSIONS.QUEUE_READ, label: 'View Queue', description: 'Monitor patient queue' },
      {
        key: PERMISSIONS.QUEUE_CREATE,
        label: 'Add to Queue',
        description: 'Add patients to queue',
      },
      { key: PERMISSIONS.QUEUE_UPDATE, label: 'Update Queue', description: 'Modify queue status' },
      {
        key: PERMISSIONS.QUEUE_DELETE,
        label: 'Remove from Queue',
        description: 'Remove patients from queue',
      },
      { key: PERMISSIONS.QUEUE_SEARCH, label: 'Search Queue', description: 'Search queue entries' },
      {
        key: PERMISSIONS.QUEUE_ADMIN,
        label: 'Admin Queue',
        description: 'Access admin queue features',
      },
    ],
  },
  {
    name: 'Service & Billing',
    permissions: [
      {
        key: PERMISSIONS.SERVICES_READ,
        label: 'View Services',
        description: 'Access service catalog',
      },
      {
        key: PERMISSIONS.SERVICES_CREATE,
        label: 'Create Services',
        description: 'Add new services',
      },
      {
        key: PERMISSIONS.SERVICES_UPDATE,
        label: 'Update Services',
        description: 'Modify service details',
      },
      {
        key: PERMISSIONS.SERVICES_DELETE,
        label: 'Delete Services',
        description: 'Remove services',
      },
      {
        key: PERMISSIONS.SERVICES_SEARCH,
        label: 'Search Services',
        description: 'Search services for visits',
      },
      {
        key: PERMISSIONS.BILLING_READ,
        label: 'View Billing',
        description: 'Access billing information',
      },
      { key: PERMISSIONS.BILLING_CREATE, label: 'Create Bills', description: 'Generate bills' },
      {
        key: PERMISSIONS.BILLING_UPDATE,
        label: 'Update Bills',
        description: 'Modify billing details',
      },
      {
        key: PERMISSIONS.BILLING_DELETE,
        label: 'Delete Bills',
        description: 'Remove billing records',
      },
    ],
  },
  {
    name: 'System & Reports',
    permissions: [
      {
        key: PERMISSIONS.INVENTORY_READ,
        label: 'View Inventory',
        description: 'Access inventory data',
      },
      {
        key: PERMISSIONS.INVENTORY_CREATE,
        label: 'Add Inventory',
        description: 'Add inventory items',
      },
      {
        key: PERMISSIONS.INVENTORY_UPDATE,
        label: 'Update Inventory',
        description: 'Modify inventory',
      },
      {
        key: PERMISSIONS.INVENTORY_DELETE,
        label: 'Delete Inventory',
        description: 'Remove inventory items',
      },
      {
        key: PERMISSIONS.REPORTS_READ,
        label: 'View Reports',
        description: 'Access system reports',
      },
      {
        key: PERMISSIONS.REPORTS_CREATE,
        label: 'Create Reports',
        description: 'Generate custom reports',
      },
      {
        key: PERMISSIONS.SYSTEM_READ,
        label: 'View System Settings',
        description: 'Access system configuration',
      },
      {
        key: PERMISSIONS.SYSTEM_UPDATE,
        label: 'Update System Settings',
        description: 'Modify system settings',
      },
    ],
  },
] as const;
