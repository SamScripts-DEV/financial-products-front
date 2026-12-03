import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { AppError, AppErrorKind, isAppError } from './app-error.model';

export const ERROR_MESSAGES: Readonly<Record<AppErrorKind, string>> = {
  network: 'No se pudo conectar con el servidor. Por favor, revise su conexión a internet.',
  badRequest:
    'La solicitud enviada al servidor es incorrecta. Por favor, verifique los datos ingresados.',
  unauthorized: 'No tiene permisos para realizar esta acción.',
  notFound: 'El recurso solicitado no se encontró en el servidor.',
  server: 'Ocurrió un error en el servidor. Por favor, inténtelo de nuevo más tarde.',
  unknown: 'Ocurrió un error desconocido. Por favor, inténtelo de nuevo más tarde.',
};

const NETWORK_ERROR_STATUS = 0;
const SERVER_ERROR_MIN_STATUS = HttpStatusCode.InternalServerError;
const NON_HTTP_ERROR_STATUS = -1;

const KIND_BY_STATUS: ReadonlyMap<number, AppErrorKind> = new Map([
  [NETWORK_ERROR_STATUS, 'network'],
  [HttpStatusCode.BadRequest, 'badRequest'],
  [HttpStatusCode.Unauthorized, 'unauthorized'],
  [HttpStatusCode.NotFound, 'notFound'],
]);

function resolveKind(status: number): AppErrorKind {
  if (status >= SERVER_ERROR_MIN_STATUS) {
    return 'server';
  }
  return KIND_BY_STATUS.get(status) ?? 'unknown';
}

export function mapHttpError(error: HttpErrorResponse): AppError {
  const kind = resolveKind(error.status);
  return { kind, status: error.status, message: ERROR_MESSAGES[kind] };
}

export function toAppError(error: unknown): AppError {
  return isAppError(error)
    ? error
    : { kind: 'unknown', status: NON_HTTP_ERROR_STATUS, message: ERROR_MESSAGES.unknown };
}
