export class ApiErrorResponse {
  constructor(statusCode: number, error: unknown) {
    this.statusCode = statusCode;
    this.message = error instanceof Error ? error.message : 'unknown error';
  }

  statusCode: number;
  message: string;
}

export const isApiErrorResponse = (response: object): response is ApiErrorResponse =>
  'message' in response;
