import { Component, inject } from '@angular/core';
import { ToastType } from './toast.model';
import { ToastService } from './toast.service';

interface ToastA11y {
  readonly role: 'status' | 'alert';
  readonly live: 'polite' | 'assertive';
}

const A11Y_BY_TYPE: Readonly<Record<ToastType, ToastA11y>> = {
  success: { role: 'status', live: 'polite' },
  info: { role: 'status', live: 'polite' },
  error: { role: 'alert', live: 'assertive' },
};

@Component({
  selector: 'app-toast-container',
  templateUrl: './toast-container.html',
  styleUrl: './toast-container.scss',
})
export class ToastContainer {
  private readonly toastService = inject(ToastService);

  protected readonly toasts = this.toastService.toasts;
  protected readonly a11yByType = A11Y_BY_TYPE;

  protected dismiss(id: number): void {
    this.toastService.dismiss(id);
  }

  protected pause(id: number): void {
    this.toastService.pause(id);
  }

  protected resume(id: number): void {
    this.toastService.resume(id);
  }
}
