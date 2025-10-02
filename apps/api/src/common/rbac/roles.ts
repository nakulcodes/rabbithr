/**
 * Centralized Role Configuration for Eye Hospital System
 *
 * This file defines all default roles and their associated permissions.
 * Roles are hierarchical and follow the principle of least privilege.
 */

export interface RoleDefinition {
  name: string;
  displayName: string;
  description: string;
  permissions: string[];
  isSystem: boolean;
  priority: number; // Higher number = higher priority
}

export const ROLE_NAMES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  DOCTOR: 'doctor',
  OPTOMETRIST: 'optometrist',
  COUNSELLOR: 'counsellor',
  RECEPTIONIST: 'receptionist',
  BILLING_STAFF: 'billing_staff',
} as const;

export const ROLES: Record<string, RoleDefinition> = {
  [ROLE_NAMES.SUPER_ADMIN]: {
    name: ROLE_NAMES.SUPER_ADMIN,
    displayName: 'Super Administrator',
    description: 'Full system access with all permissions',
    permissions: [
      // Full wildcard permission - can do everything
      '*:*',
    ],
    isSystem: true,
    priority: 1000,
  },

  [ROLE_NAMES.ADMIN]: {
    name: ROLE_NAMES.ADMIN,
    displayName: 'Administrator',
    description: 'Hospital administration and management',
    permissions: [
      // User Management
      'user:read',
      'user:create',
      'user:update',
      'user:delete',

      // Role Management (read only for admin)
      'role:read',

      // Patient Management
      'patient:read',
      'patient:create',
      'patient:update',
      'patient:delete',

      // Appointments
      'appointment:read',
      'appointment:create',
      'appointment:update',
      'appointment:delete',

      // Billing (full access)
      'billing:read',
      'billing:create',
      'billing:update',
      'billing:delete',

      // Inventory management
      'inventory:read',
      'inventory:create',
      'inventory:update',
      'inventory:delete',

      // Reports
      'report:read',
      'report:create',
      'report:export',

      // System settings (limited)
      'system:read',
      'system:audit',

      // Auth
      'auth:login',
      'auth:logout',
      'auth:change_password',
    ],
    isSystem: true,
    priority: 900,
  },

  [ROLE_NAMES.DOCTOR]: {
    name: ROLE_NAMES.DOCTOR,
    displayName: 'Doctor',
    description: 'Medical doctor with clinical permissions',
    permissions: [
      // Patient access
      'patient:read',
      'patient:create',
      'patient:update',

      // Medical records
      'medical_record:read',
      'medical_record:create',
      'medical_record:update',

      // Examinations
      'examination:read',
      'examination:create',
      'examination:update',

      // Prescriptions
      'prescription:read',
      'prescription:create',
      'prescription:update',

      // Appointments
      'appointment:read',
      'appointment:update',

      // Reports (clinical)
      'report:read',
      'report:create',

      // Auth
      'auth:login',
      'auth:logout',
      'auth:change_password',
    ],
    isSystem: true,
    priority: 700,
  },

  [ROLE_NAMES.OPTOMETRIST]: {
    name: ROLE_NAMES.OPTOMETRIST,
    displayName: 'Optometrist',
    description: 'Vision care and eye examinations specialist',
    permissions: [
      // Patient access
      'patient:read',
      'patient:update',

      // Medical records (limited)
      'medical_record:read',
      'medical_record:create',
      'medical_record:update',

      // Examinations (vision tests)
      'examination:read',
      'examination:create',
      'examination:update',

      // Prescriptions (glasses/contacts)
      'prescription:read',
      'prescription:create',

      // Appointments
      'appointment:read',
      'appointment:update',

      // Reports (limited)
      'report:read',

      // Auth
      'auth:login',
      'auth:logout',
      'auth:change_password',
    ],
    isSystem: true,
    priority: 600,
  },

  [ROLE_NAMES.COUNSELLOR]: {
    name: ROLE_NAMES.COUNSELLOR,
    displayName: 'Counsellor',
    description: 'Patient counselling and support services',
    permissions: [
      // Patient access (counselling focused)
      'patient:read',
      'patient:update',

      // Medical records (counselling notes)
      'medical_record:read',
      'medical_record:create',
      'medical_record:update',

      // Appointments
      'appointment:read',
      'appointment:create',
      'appointment:update',

      // Reports (counselling)
      'report:read',
      'report:create',

      // Auth
      'auth:login',
      'auth:logout',
      'auth:change_password',
    ],
    isSystem: true,
    priority: 550,
  },

  [ROLE_NAMES.RECEPTIONIST]: {
    name: ROLE_NAMES.RECEPTIONIST,
    displayName: 'Receptionist',
    description: 'Front desk and appointment management',
    permissions: [
      // Patient (basic)
      'patient:read',
      'patient:create',
      'patient:update',

      // Appointments (full)
      'appointment:read',
      'appointment:create',
      'appointment:update',
      'appointment:delete',

      // Queue Management
      'queue:read',
      'queue:create',
      'queue:update',
      'queue:delete',

      // Billing (read only)
      'billing:read',

      // Auth
      'auth:login',
      'auth:logout',
      'auth:change_password',
    ],
    isSystem: true,
    priority: 350,
  },

  [ROLE_NAMES.BILLING_STAFF]: {
    name: ROLE_NAMES.BILLING_STAFF,
    displayName: 'Billing Staff',
    description: 'Billing and insurance processing',
    permissions: [
      // Patient (billing info)
      'patient:read',

      // Billing (full)
      'billing:read',
      'billing:create',
      'billing:update',
      'billing:delete',

      // Inventory (read for pricing)
      'inventory:read',

      // Appointments (view for billing)
      'appointment:read',

      // Reports (financial)
      'report:read',
      'report:create',
      'report:export',

      // Auth
      'auth:login',
      'auth:logout',
      'auth:change_password',
    ],
    isSystem: true,
    priority: 300,
  },
};

/**
 * Get all role definitions
 */
export function getAllRoles(): RoleDefinition[] {
  return Object.values(ROLES);
}

/**
 * Get role by name
 */
export function getRoleByName(name: string): RoleDefinition | undefined {
  return ROLES[name];
}

/**
 * Get system roles (built-in roles that cannot be deleted)
 */
export function getSystemRoles(): RoleDefinition[] {
  return Object.values(ROLES).filter((role) => role.isSystem);
}

/**
 * Get custom roles (user-created roles that can be modified)
 */
export function getCustomRoles(): RoleDefinition[] {
  return Object.values(ROLES).filter((role) => !role.isSystem);
}

/**
 * Check if role exists
 */
export function isValidRole(roleName: string): boolean {
  return roleName in ROLES;
}

/**
 * Get permissions for a role
 */
export function getRolePermissions(roleName: string): string[] {
  const role = ROLES[roleName];
  return role ? role.permissions : [];
}

/**
 * Check if a role has a specific permission
 */
export function roleHasPermission(roleName: string, permission: string): boolean {
  const role = ROLES[roleName];
  if (!role) return false;

  // Check for wildcard permission
  if (role.permissions.includes('*:*')) return true;

  // Check for specific permission
  return role.permissions.includes(permission);
}

/**
 * Get roles sorted by priority (highest first)
 */
export function getRolesByPriority(): RoleDefinition[] {
  return Object.values(ROLES).sort((a, b) => b.priority - a.priority);
}

/**
 * Get the highest priority role from a list of role names
 */
export function getHighestPriorityRole(roleNames: string[]): RoleDefinition | undefined {
  const validRoles = roleNames.map((name) => ROLES[name]).filter((role) => role !== undefined);

  if (validRoles.length === 0) return undefined;

  return validRoles.reduce((highest, current) =>
    current.priority > highest.priority ? current : highest,
  );
}
