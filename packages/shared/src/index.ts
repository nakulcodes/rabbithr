// auth scope
export { UserRole, isUserRole } from './auth/UserRole';
export { AuthProfileResponse, AuthProfile } from './auth/AuthProfileResponse';
export { AuthLoginRequest } from './auth/AuthLoginRequest';
export { AuthRegisterRequest } from './auth/AuthRegisterRequest';
export { AuthImpersonateRequest } from './auth/AuthImpersonateRequest';
export { AuthSessionResponse } from './auth/AuthSessionResponse';
export { AuthVerifySessionResponse } from './auth/AuthVerifySessionResponse';

// constants
export type { Theme } from './Theme';

// API DTOs
export { ApiErrorResponse, isApiErrorResponse } from './ApiErrorResponse';
export { ApiOkResponse, isApiOkResponse } from './ApiOkResponse';
export {
  ApiPaginatedResponse,
  isApiPaginatedResponse,
  type PaginationInfo,
} from './ApiPaginatedResponse';

// utils
export { delay } from './utils/delay';
export { hasErrorMessage } from './utils/hasErrorMessage';

// routes
export * from './routes';

// enums
export * from './enums';

// module DTOs
export * from './modules/patient';
export * from './modules/user';
export * from './modules/role';
export * from './modules/service';
export * from './modules/visit';
export * from './modules/queue';

// common DTOs
export * from './dto/pagination-query.dto';

// UI types
export * from './ui';

// auth types
export * from './modules/auth';

// common module DTOs
export * from './modules/common';

// RBAC exports
export * from './rbac';

export * from './utils/device-info';
export * from './utils/email-handler';
