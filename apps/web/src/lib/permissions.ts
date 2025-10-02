/**
 * Frontend Permission Definitions
 *
 * CAUTION: This file is duplicated from @template/shared/src/rbac/permissions.ts
 * to avoid pulling NestJS dependencies into the frontend bundle.
 *
 * Keep this file in sync with the shared package manually when permissions change.
 * Any updates to permissions in the backend must be reflected here.
 */

// Type definition for permission strings
export type PermissionString =
  | 'users:create'
  | 'users:read'
  | 'users:update'
  | 'users:delete'
  | 'users:search'
  | 'roles:create'
  | 'roles:read'
  | 'roles:update'
  | 'roles:delete'
  | 'roles:search'
  | 'patients:create'
  | 'patients:read'
  | 'patients:update'
  | 'patients:delete'
  | 'patients:search'
  | 'visits:create'
  | 'visits:read'
  | 'visits:update'
  | 'visits:delete'
  | 'visits:search'
  | 'services:create'
  | 'services:read'
  | 'services:update'
  | 'services:delete'
  | 'services:search'
  | 'queue:create'
  | 'queue:read'
  | 'queue:update'
  | 'queue:delete'
  | 'queue:search'
  | 'queue:admin'
  | 'departments:create'
  | 'departments:read'
  | 'departments:update'
  | 'departments:delete'
  | 'departments:search'
  | 'inventory:create'
  | 'inventory:read'
  | 'inventory:update'
  | 'inventory:delete'
  | 'inventory:search'
  | 'billing:create'
  | 'billing:read'
  | 'billing:update'
  | 'billing:delete'
  | 'billing:search'
  | 'reports:read'
  | 'reports:create'
  | 'system:read'
  | 'system:update';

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

// Permission categories organized by module for UI
export const PERMISSION_CATEGORIES = [
  {
    module: 'Users',
    permissions: [
      {
        key: PERMISSIONS.USERS_CREATE,
        action: 'create',
        description: 'Create new user accounts',
      },
      {
        key: PERMISSIONS.USERS_READ,
        action: 'read',
        description: 'View user details and list',
      },
      {
        key: PERMISSIONS.USERS_UPDATE,
        action: 'update',
        description: 'Edit user information',
      },
      {
        key: PERMISSIONS.USERS_DELETE,
        action: 'delete',
        description: 'Remove users permanently',
      },
      {
        key: PERMISSIONS.USERS_SEARCH,
        action: 'search',
        description: 'Search users for selection',
      },
    ],
  },
  {
    module: 'Roles',
    permissions: [
      {
        key: PERMISSIONS.ROLES_CREATE,
        action: 'create',
        description: 'Create new roles',
      },
      {
        key: PERMISSIONS.ROLES_READ,
        action: 'read',
        description: 'View roles and permissions',
      },
      {
        key: PERMISSIONS.ROLES_UPDATE,
        action: 'update',
        description: 'Modify role permissions',
      },
      {
        key: PERMISSIONS.ROLES_DELETE,
        action: 'delete',
        description: 'Remove roles from system',
      },
      {
        key: PERMISSIONS.ROLES_SEARCH,
        action: 'search',
        description: 'Search roles for selection',
      },
    ],
  },
  {
    module: 'Patients',
    permissions: [
      {
        key: PERMISSIONS.PATIENTS_CREATE,
        action: 'create',
        description: 'Register new patients',
      },
      {
        key: PERMISSIONS.PATIENTS_READ,
        action: 'read',
        description: 'Access patient records',
      },
      {
        key: PERMISSIONS.PATIENTS_UPDATE,
        action: 'update',
        description: 'Edit patient information',
      },
      {
        key: PERMISSIONS.PATIENTS_DELETE,
        action: 'delete',
        description: 'Remove patient records',
      },
      {
        key: PERMISSIONS.PATIENTS_SEARCH,
        action: 'search',
        description: 'Search patient database',
      },
    ],
  },
  {
    module: 'Visits',
    permissions: [
      {
        key: PERMISSIONS.VISITS_CREATE,
        action: 'create',
        description: 'Schedule new patient visits',
      },
      {
        key: PERMISSIONS.VISITS_READ,
        action: 'read',
        description: 'View visit history and details',
      },
      {
        key: PERMISSIONS.VISITS_UPDATE,
        action: 'update',
        description: 'Modify visit information',
      },
      {
        key: PERMISSIONS.VISITS_DELETE,
        action: 'delete',
        description: 'Cancel and remove visits',
      },
      {
        key: PERMISSIONS.VISITS_SEARCH,
        action: 'search',
        description: 'Search visit records',
      },
    ],
  },
  {
    module: 'Queue',
    permissions: [
      {
        key: PERMISSIONS.QUEUE_CREATE,
        action: 'create',
        description: 'Add patients to queue',
      },
      {
        key: PERMISSIONS.QUEUE_READ,
        action: 'read',
        description: 'View queue status',
      },
      {
        key: PERMISSIONS.QUEUE_UPDATE,
        action: 'update',
        description: 'Update queue entries',
      },
      {
        key: PERMISSIONS.QUEUE_DELETE,
        action: 'delete',
        description: 'Remove from queue',
      },
      {
        key: PERMISSIONS.QUEUE_SEARCH,
        action: 'search',
        description: 'Search queue entries',
      },
      {
        key: PERMISSIONS.QUEUE_ADMIN,
        action: 'admin',
        description: 'Access admin queue features',
      },
    ],
  },
  {
    module: 'Services',
    permissions: [
      {
        key: PERMISSIONS.SERVICES_CREATE,
        action: 'create',
        description: 'Add new medical services',
      },
      {
        key: PERMISSIONS.SERVICES_READ,
        action: 'read',
        description: 'View service catalog',
      },
      {
        key: PERMISSIONS.SERVICES_UPDATE,
        action: 'update',
        description: 'Modify service details',
      },
      {
        key: PERMISSIONS.SERVICES_DELETE,
        action: 'delete',
        description: 'Remove services',
      },
      {
        key: PERMISSIONS.SERVICES_SEARCH,
        action: 'search',
        description: 'Search service catalog',
      },
    ],
  },
  {
    module: 'Billing',
    permissions: [
      {
        key: PERMISSIONS.BILLING_CREATE,
        action: 'create',
        description: 'Generate new invoices',
      },
      {
        key: PERMISSIONS.BILLING_READ,
        action: 'read',
        description: 'View billing records',
      },
      {
        key: PERMISSIONS.BILLING_UPDATE,
        action: 'update',
        description: 'Modify billing info',
      },
      {
        key: PERMISSIONS.BILLING_DELETE,
        action: 'delete',
        description: 'Remove billing records',
      },
      {
        key: PERMISSIONS.BILLING_SEARCH,
        action: 'search',
        description: 'Search billing history',
      },
    ],
  },
  {
    module: 'Inventory',
    permissions: [
      {
        key: PERMISSIONS.INVENTORY_CREATE,
        action: 'create',
        description: 'Add new inventory items',
      },
      {
        key: PERMISSIONS.INVENTORY_READ,
        action: 'read',
        description: 'Monitor stock levels',
      },
      {
        key: PERMISSIONS.INVENTORY_UPDATE,
        action: 'update',
        description: 'Update stock quantities',
      },
      {
        key: PERMISSIONS.INVENTORY_DELETE,
        action: 'delete',
        description: 'Remove inventory items',
      },
      {
        key: PERMISSIONS.INVENTORY_SEARCH,
        action: 'search',
        description: 'Search inventory',
      },
    ],
  },
  {
    module: 'Departments',
    permissions: [
      {
        key: PERMISSIONS.DEPARTMENTS_CREATE,
        action: 'create',
        description: 'Create new departments',
      },
      {
        key: PERMISSIONS.DEPARTMENTS_READ,
        action: 'read',
        description: 'View department structure',
      },
      {
        key: PERMISSIONS.DEPARTMENTS_UPDATE,
        action: 'update',
        description: 'Modify departments',
      },
      {
        key: PERMISSIONS.DEPARTMENTS_DELETE,
        action: 'delete',
        description: 'Remove departments',
      },
      {
        key: PERMISSIONS.DEPARTMENTS_SEARCH,
        action: 'search',
        description: 'Search departments',
      },
    ],
  },
  {
    module: 'Reports',
    permissions: [
      {
        key: PERMISSIONS.REPORTS_CREATE,
        action: 'create',
        description: 'Generate new reports',
      },
      {
        key: PERMISSIONS.REPORTS_READ,
        action: 'read',
        description: 'Access system reports',
      },
    ],
  },
  {
    module: 'System',
    permissions: [
      {
        key: PERMISSIONS.SYSTEM_READ,
        action: 'read',
        description: 'View system configuration',
      },
      {
        key: PERMISSIONS.SYSTEM_UPDATE,
        action: 'update',
        description: 'Modify system settings',
      },
    ],
  },
];
