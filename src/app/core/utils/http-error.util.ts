import { HttpErrorResponse } from '@angular/common/http';

export function messageFromHttpError(
  err: unknown,
  fallback = 'Request failed.',
): string {
  if (err instanceof HttpErrorResponse) {
    const body = err.error;
    if (body && typeof body === 'object' && 'message' in body) {
      const message = (body as { message: unknown }).message;
      if (typeof message === 'string' && message.trim()) {
        return message;
      }
    }
    if (typeof body === 'string' && body.trim()) {
      return body;
    }
  }
  return fallback;
}

/** Like messageFromHttpError, for requests made with responseType 'blob' (the JSON error body arrives as a Blob). */
export async function messageFromBlobHttpError(err: unknown, fallback = 'Request failed.'): Promise<string> {
  if (err instanceof HttpErrorResponse && err.error instanceof Blob) {
    try {
      const parsed = JSON.parse(await err.error.text()) as { message?: unknown };
      if (typeof parsed.message === 'string' && parsed.message.trim()) {
        return parsed.message;
      }
    } catch {
      // Not JSON (e.g. proxy HTML error page); fall through to the fallback.
    }
    return fallback;
  }
  return messageFromHttpError(err, fallback);
}
