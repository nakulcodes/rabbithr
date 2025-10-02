import { ApiResponseDto, PaginationDto } from '@template/shared';

/**
 * Handle normal API response with consistent format
 */
export function handleNormalResponse<T>(
  data: T,
  message: string = 'Request successful',
  statusCode: number = 200,
  path: string = '',
): ApiResponseDto<T> {
  return {
    statusCode,
    message,
    data,
    timestamp: new Date().toISOString(),
    path,
  };
}

/**
 * Handle paginated API response with consistent format
 */
export function handlePaginatedResponse<T>(
  items: T[],
  pagination: {
    page: number;
    limit: number;
    total: number;
  },
  message: string = 'Request successful',
  statusCode: number = 200,
  path: string = '',
): ApiResponseDto<{
  items: T[];
  pagination: PaginationDto;
}> {
  const totalPages = Math.ceil(pagination.total / pagination.limit);

  return {
    statusCode,
    message,
    data: {
      items,
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        total: pagination.total,
        totalPages,
      },
    },
    timestamp: new Date().toISOString(),
    path,
  };
}
