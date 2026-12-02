import type { NextFunction, Request, Response } from 'express';
import { HTTP_STATUS, HttpError } from '../errors/http-error.ts';

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const httpError = toHttpError(error);
  res.status(httpError.status).json({ name: httpError.name, message: httpError.message });
}

function toHttpError(error: unknown): HttpError {
  if (error instanceof HttpError) {
    return error;
  }
  if (error instanceof SyntaxError) {
    return HttpError.badRequest('Request body must be valid JSON');
  }
  return new HttpError(
    HTTP_STATUS.internalServerError,
    'InternalServerError',
    'Unexpected server error',
  );
}
