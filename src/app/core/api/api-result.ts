/** Transport-level error carried by every API call. */
export interface ApiError {
  readonly code: string;
  readonly message: string;
  readonly status?: number;
}

/**
 * Explicit success/failure union. Facades never see thrown HTTP errors, so
 * templates can render an error state without try/catch.
 */
export type Result<T> =
  { readonly ok: true; readonly data: T } | { readonly ok: false; readonly error: ApiError };

export function ok<T>(data: T): Result<T> {
  return { ok: true, data };
}

export function fail<T = never>(code: string, message: string, status?: number): Result<T> {
  return { ok: false, error: { code, message, status } };
}
