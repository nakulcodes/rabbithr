// Client-safe exports - no server-side decorators or NestJS dependencies

// Pure types only
export type { Theme } from './Theme';

// API response types (no decorators)
export type { ApiErrorResponse } from './ApiErrorResponse';
export type { ApiOkResponse } from './ApiOkResponse';
export type { ApiPaginatedResponse, PaginationInfo } from './ApiPaginatedResponse';

// Client-safe utilities
export { delay } from './utils/delay';
export { hasErrorMessage } from './utils/hasErrorMessage';

// Enums (safe for client)
export * from './enums';

// UI types only
export * from './ui';

// Client-safe interfaces and types from modules
export * from './modules/patient/types';
export * from './modules/auth/types';
export * from './modules/user/types';
export * from './modules/role/types';
export * from './modules/service/types';
export * from './modules/visit/types';
export * from './modules/queue/types';
