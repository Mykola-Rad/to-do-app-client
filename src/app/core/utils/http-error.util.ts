import { HttpErrorResponse } from '@angular/common/http';
import { ApiErrorBody } from '../api/models/api-error.model';

const DEFAULT_ERROR_MESSAGE = 'Something went wrong. Please try again.';
const NETWORK_ERROR_MESSAGE =
  'Could not reach the server. Check your connection and try again.';

export function extractErrorMessage(
  error: unknown,
  fallback: string = DEFAULT_ERROR_MESSAGE,
): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return NETWORK_ERROR_MESSAGE;
    }

    const body = error.error as ApiErrorBody | null;
    if (body?.message) {
      return body.message;
    }

    return fallback;
  }

  return fallback;
}
