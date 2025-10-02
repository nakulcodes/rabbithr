export class ApiOkResponse<T = unknown> {
  constructor(
    data: T,
    message: string = 'Request successful',
    statusCode: number = 200,
    path: string = '',
  ) {
    this.statusCode = statusCode;
    this.message = message;
    this.data = data;
    this.timestamp = new Date().toISOString();
    this.path = path;
  }

  statusCode: number;
  message: string;
  data: T;
  timestamp: string;
  path: string;
}

export const isApiOkResponse = <T>(response: object): response is ApiOkResponse<T> =>
  'statusCode' in response &&
  'message' in response &&
  'data' in response &&
  'timestamp' in response &&
  'path' in response;
