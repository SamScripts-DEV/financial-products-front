import { Service, computed, signal } from '@angular/core';
import {
  ConfirmDialogOptions,
  ConfirmDialogRequest,
  DEFAULT_CANCEL_LABEL,
  DEFAULT_CONFIRM_LABEL,
} from './confirm-dialog.model';

interface PendingConfirmation {
  readonly request: ConfirmDialogRequest;
  readonly settle: (confirmed: boolean) => void;
}

function toRequest({
  title,
  message,
  confirmLabel = DEFAULT_CONFIRM_LABEL,
  cancelLabel = DEFAULT_CANCEL_LABEL,
}: ConfirmDialogOptions): ConfirmDialogRequest {
  return { title: title ?? null, message, confirmLabel, cancelLabel };
}

@Service()
export class ConfirmDialogService {
  private readonly pending = signal<PendingConfirmation | null>(null);

  readonly request = computed(() => this.pending()?.request ?? null);
  readonly isOpen = computed(() => this.pending() !== null);

  open(options: ConfirmDialogOptions): Promise<boolean> {
    this.resolve(false);
    return new Promise((settle) => this.pending.set({ request: toRequest(options), settle }));
  }

  resolve(confirmed: boolean): void {
    const pending = this.pending();
    this.pending.set(null);
    pending?.settle(confirmed);
  }
}
