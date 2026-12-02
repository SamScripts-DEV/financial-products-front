import { HttpErrorResponse } from '@angular/common/http';
import { AppErrorKind, isAppError } from './app-error.model';
import { ERROR_MESSAGES, mapHttpError, toAppError } from './http-error.mapper';

describe('mapHttpError', () => {
  it.each<[number, AppErrorKind]>([
    [0, 'network'],
    [400, 'badRequest'],
    [401, 'unauthorized'],
    [404, 'notFound'],
    [500, 'server'],
    [503, 'server'],
    [403, 'unknown'],
    [409, 'unknown'],
  ])('should map status %i to %s', (status, kind) => {
    const error = new HttpErrorResponse({ status });

    const result = mapHttpError(error);

    expect(result).toEqual({ kind, status, message: ERROR_MESSAGES[kind] });
  });

  it('should use the spanish message instead of the backend message', () => {
    const error = new HttpErrorResponse({
      status: 401,
      error: { name: 'Unauthorized', message: 'You must be the owner' },
    });

    const result = mapHttpError(error);

    expect(result.message).toBe(ERROR_MESSAGES.unauthorized);
  });
});

describe('isAppError', () => {
  it('should return true for a mapped error', () => {
    const appError = mapHttpError(new HttpErrorResponse({ status: 404 }));

    expect(isAppError(appError)).toBe(true);
  });

  it.each([null, undefined, 'error', new Error('boom'), { kind: 'network' }])(
    'should return false for %p',
    (value) => {
      expect(isAppError(value)).toBe(false);
    },
  );
});

describe('toAppError', () => {
  it('should return an AppError unchanged', () => {
    const appError = mapHttpError(new HttpErrorResponse({ status: 404 }));

    expect(toAppError(appError)).toBe(appError);
  });

  it('should map any other error to an unknown AppError', () => {
    expect(toAppError(new Error('boom'))).toEqual({
      kind: 'unknown',
      status: -1,
      message: ERROR_MESSAGES.unknown,
    });
  });
});
