export const HTTP_STATUS = {
  badRequest: 400,
  unauthorized: 401,
  notFound: 404,
  internalServerError: 500,
} as const;

export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, name: string, message: string) {
    super(message);
    this.status = status;
    this.name = name;
  }

  static badRequest(message: string): HttpError {
    return new HttpError(HTTP_STATUS.badRequest, 'BadRequestError', message);
  }

  static unauthorized(message: string): HttpError {
    return new HttpError(HTTP_STATUS.unauthorized, 'UnauthorizedError', message);
  }

  static notFound(message: string): HttpError {
    return new HttpError(HTTP_STATUS.notFound, 'NotFoundError', message);
  }
}
