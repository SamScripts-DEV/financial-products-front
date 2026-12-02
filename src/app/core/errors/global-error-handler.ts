import { ErrorHandler, Injectable, inject, isDevMode } from '@angular/core';
import { ToastService } from '../notifications/toast.service';
import { isAppError } from './app-error.model';
import { ERROR_MESSAGES } from './http-error.mapper';

@Injectable()
export class GlobalErrorHandler extends ErrorHandler {
  private readonly toastService = inject(ToastService);

  override handleError(error: unknown): void {
    this.toastService.error(isAppError(error) ? error.message : ERROR_MESSAGES.unknown);
    if (isDevMode()) {
      super.handleError(error);
    }
  }
}
