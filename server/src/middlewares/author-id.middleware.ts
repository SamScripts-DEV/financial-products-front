import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../errors/http-error.ts';

const AUTHOR_ID_HEADER = 'authorId';
const AUTHOR_ID_LOCAL = 'authorId';

export function requireAuthorId(req: Request, res: Response, next: NextFunction): void {
  const authorId = req.header(AUTHOR_ID_HEADER)?.trim();
  if (!authorId) {
    next(HttpError.badRequest(`Header ${AUTHOR_ID_HEADER} is required`));
    return;
  }
  res.locals[AUTHOR_ID_LOCAL] = authorId;
  next();
}

export function getAuthorId(res: Response): string {
  const authorId: unknown = res.locals[AUTHOR_ID_LOCAL];
  if (typeof authorId !== 'string') {
    throw HttpError.badRequest(`Header ${AUTHOR_ID_HEADER} is required`);
  }
  return authorId;
}
