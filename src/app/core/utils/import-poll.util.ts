import { EMPTY, Observable, expand, switchMap, throwError, timer } from 'rxjs';

export const IMPORT_POLL_TIMEOUT_USER_MESSAGE =
  'This import is taking longer than expected. Please check Import history again in a few minutes. If the status still has not updated, contact the support team.';

export class ImportPollTimeoutError extends Error {
  override readonly name = 'ImportPollTimeoutError';

  constructor(message = IMPORT_POLL_TIMEOUT_USER_MESSAGE) {
    super(message);
  }
}

export interface ImportPollOptions {
  /** Delay before the second status request. */
  initialDelayMs?: number;
  /** Cap for backoff delay between requests. */
  maxDelayMs?: number;
  backoffMultiplier?: number;
  /** Maximum HTTP status checks (includes the first immediate check). */
  maxAttempts?: number;
  /** Wall-clock limit for polling. */
  maxElapsedMs?: number;
}

const DEFAULT_IMPORT_POLL_OPTIONS: ImportPollOptions = {
  initialDelayMs: 1500,
  maxDelayMs: 24_000,
  backoffMultiplier: 1.6,
  maxAttempts: 32,
  maxElapsedMs: 8 * 60_000,
};

export function isImportPollTimeoutError(err: unknown): err is ImportPollTimeoutError {
  return err instanceof ImportPollTimeoutError;
}

export function resolveImportPollFailure(
  err: unknown,
  networkFallback = 'Could not refresh import status.',
): { timedOut: boolean; message: string } {
  if (isImportPollTimeoutError(err)) {
    return { timedOut: true, message: err.message };
  }
  const apiMessage = (err as { error?: { message?: string } })?.error?.message;
  return { timedOut: false, message: apiMessage ?? networkFallback };
}

/**
 * Polls `fetch` until `isTerminal` returns true, using exponential backoff between requests.
 * Stops with {@link ImportPollTimeoutError} when limits are exceeded.
 */
export function pollWithExponentialBackoff<T>(
  fetch: () => Observable<T>,
  isTerminal: (value: T) => boolean,
  options: ImportPollOptions = {},
): Observable<T> {
  const opts = { ...DEFAULT_IMPORT_POLL_OPTIONS, ...options };
  const startedAt = Date.now();
  let attempts = 1;
  let delayMs = opts.initialDelayMs!;

  return fetch().pipe(
    expand((response) => {
      if (isTerminal(response)) {
        return EMPTY;
      }
      if (attempts >= opts.maxAttempts! || Date.now() - startedAt > opts.maxElapsedMs!) {
        return throwError(() => new ImportPollTimeoutError());
      }
      const waitMs = delayMs;
      delayMs = Math.min(opts.maxDelayMs!, Math.round(delayMs * opts.backoffMultiplier!));
      attempts += 1;
      return timer(waitMs).pipe(switchMap(() => fetch()));
    }),
  );
}
