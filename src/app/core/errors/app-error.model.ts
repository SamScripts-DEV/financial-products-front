export type AppErrorKind =
  'network' | 'badRequest' | 'unauthorized' | 'notFound' | 'server' | 'unknown';

export interface AppError {
  readonly kind: AppErrorKind;
  readonly status: number;
  readonly message: string;
}

export function isAppError(value: unknown): value is AppError {
  return (
    typeof value === 'object' &&
    value !== null &&
    'kind' in value &&
    'status' in value &&
    'message' in value
  );
}
