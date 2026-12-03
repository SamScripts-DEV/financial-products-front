export const DEFAULT_CONFIRM_LABEL = 'Confirmar';
export const DEFAULT_CANCEL_LABEL = 'Cancelar';

export interface ConfirmDialogOptions {
  readonly title?: string;
  readonly message: string;
  readonly confirmLabel?: string;
  readonly cancelLabel?: string;
}

export interface ConfirmDialogRequest {
  readonly title: string | null;
  readonly message: string;
  readonly confirmLabel: string;
  readonly cancelLabel: string;
}
