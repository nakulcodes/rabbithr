import { isArray, isObject } from 'class-validator';

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export class ApiPaginatedResponse<T> {
  constructor(
    items: T[],
    pagination: { page: number; limit: number; total: number },
    message: string = 'Request successful',
    statusCode: number = 200,
    path: string = '',
  ) {
    this.statusCode = statusCode;
    this.message = message;
    this.data = {
      items,
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        total: pagination.total,
        totalPages: Math.ceil(pagination.total / pagination.limit),
      },
    };
    this.timestamp = new Date().toISOString();
    this.path = path;
  }

  statusCode: number;
  message: string;
  data: {
    items: T[];
    pagination: PaginationInfo;
  };
  timestamp: string;
  path: string;
}

export const isApiPaginatedResponse = <T>(response: object): response is ApiPaginatedResponse<T> =>
  'statusCode' in response &&
  'message' in response &&
  'data' in response &&
  'timestamp' in response &&
  'path' in response &&
  isObject(response.data) &&
  'items' in response.data &&
  isArray(response.data.items) &&
  'pagination' in response.data &&
  isObject(response.data.pagination) &&
  'total' in response.data.pagination;
