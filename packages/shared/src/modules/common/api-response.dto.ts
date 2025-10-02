import { ApiProperty } from '@nestjs/swagger';

export class ApiResponseDto<T = unknown> {
  @ApiProperty({ example: 200, description: 'HTTP status code' })
  statusCode!: number;

  @ApiProperty({ example: 'Request successful', description: 'Response message' })
  message!: string;

  @ApiProperty({ description: 'Response data' })
  data?: T;

  @ApiProperty({ example: '2024-01-15T10:30:00.000Z', description: 'Timestamp of the response' })
  timestamp!: string;

  @ApiProperty({ example: '/api/v1/users', description: 'Request path' })
  path!: string;
}

export class ErrorResponseDto {
  @ApiProperty({ example: 400, description: 'HTTP status code' })
  statusCode!: number;

  @ApiProperty({ example: 'Bad Request', description: 'Error message' })
  message!: string | string[];

  @ApiProperty({ example: 'Bad Request', description: 'Error type' })
  error!: string;

  @ApiProperty({ example: '2024-01-15T10:30:00.000Z', description: 'Timestamp of the error' })
  timestamp!: string;

  @ApiProperty({ example: '/api/v1/users', description: 'Request path' })
  path!: string;
}

export class PaginationDto {
  @ApiProperty({ example: 1, description: 'Current page number' })
  page!: number;

  @ApiProperty({ example: 10, description: 'Items per page' })
  limit!: number;

  @ApiProperty({ example: 100, description: 'Total number of items' })
  total!: number;

  @ApiProperty({ example: 10, description: 'Total number of pages' })
  totalPages!: number;
}

export class PaginatedResponseDto<T> extends ApiResponseDto<{
  items: T[];
  pagination: PaginationDto;
}> {
  @ApiProperty({
    description: 'Response data containing items and pagination info',
  })
  declare data: {
    items: T[];
    pagination: PaginationDto;
  };
}
