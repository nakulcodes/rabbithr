import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { QueryFailedError, EntityNotFoundError } from 'typeorm';

interface ExceptionResponse {
  message?: string | string[];
  error?: string;
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status: number;
    let message: string | string[];
    let error: string;

    if (exception instanceof HttpException) {
      // Handle NestJS HTTP exceptions
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const responseObj = exceptionResponse as ExceptionResponse;
        message = responseObj.message || exception.message;
        error = responseObj.error || exception.name;
      } else {
        message = exception.message;
        error = exception.name;
      }
    } else if (exception instanceof QueryFailedError) {
      // Handle TypeORM query errors
      status = HttpStatus.BAD_REQUEST;

      // Handle specific database errors
      if (exception.message.includes('duplicate key value')) {
        message = 'Resource already exists';
        error = 'Conflict';
        status = HttpStatus.CONFLICT;
      } else if (exception.message.includes('foreign key constraint')) {
        message = 'Invalid reference to related resource';
        error = 'Bad Request';
      } else if (exception.message.includes('violates check constraint')) {
        message = 'Invalid data provided';
        error = 'Bad Request';
      } else {
        message = 'Database operation failed';
        error = 'Bad Request';
      }

      // Log the actual database error for debugging
      this.logger.error(`Database error: ${exception.message}`, exception.stack);
    } else if (exception instanceof EntityNotFoundError) {
      // Handle TypeORM entity not found errors
      status = HttpStatus.NOT_FOUND;
      message = 'Resource not found';
      error = 'Not Found';
    } else {
      // Handle unexpected errors
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      message = 'Internal server error';
      error = 'Internal Server Error';

      // Log the full error for debugging
      this.logger.error(
        `Unexpected error: ${exception}`,
        exception instanceof Error ? exception.stack : undefined,
      );
    }

    const timestamp = new Date().toISOString();
    const path = request.url;

    const errorResponse = {
      statusCode: status,
      message,
      error,
      timestamp,
      path,
    };

    // Log the error response (but not for client errors like 4xx)
    if (status >= 500) {
      this.logger.error(`HTTP ${status} Error`, errorResponse);
    } else if (status >= 400) {
      this.logger.warn(`HTTP ${status} Error`, errorResponse);
    }

    response.status(status).json(errorResponse);
  }
}
