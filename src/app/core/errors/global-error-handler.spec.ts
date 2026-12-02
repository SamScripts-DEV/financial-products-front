import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ToastService } from '../notifications/toast.service';
import { GlobalErrorHandler } from './global-error-handler';
import { ERROR_MESSAGES, mapHttpError } from './http-error.mapper';

describe('GlobalErrorHandler', () => {
  let handler: GlobalErrorHandler;
  let toastService: ToastService;
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [GlobalErrorHandler] });
    handler = TestBed.inject(GlobalErrorHandler);
    toastService = TestBed.inject(ToastService);
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => jest.restoreAllMocks());

  it('should show the message of an AppError', () => {
    const appError = mapHttpError(new HttpErrorResponse({ status: 404 }));

    handler.handleError(appError);

    expect(toastService.toasts()).toEqual([
      expect.objectContaining({ type: 'error', message: ERROR_MESSAGES.notFound }),
    ]);
  });

  it('should show a generic message for unexpected errors', () => {
    handler.handleError(new Error('boom'));

    expect(toastService.toasts()).toEqual([
      expect.objectContaining({ type: 'error', message: ERROR_MESSAGES.unknown }),
    ]);
  });

  it('should log the error in development mode', () => {
    const error = new Error('boom');

    handler.handleError(error);

    expect(consoleErrorSpy).toHaveBeenCalled();
  });
});
