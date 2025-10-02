import { isObject, isString } from 'class-validator';

export const hasErrorMessage = (error: unknown): error is Record<'message', string> =>
  isObject(error) && 'message' in error && isString(error.message);
