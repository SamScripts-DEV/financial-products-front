import {
  Component,
  DOCUMENT,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  viewChild,
} from '@angular/core';
import { Button } from '../../shared/ui/button/button';
import { ConfirmDialogService } from './confirm-dialog.service';

const TITLE_ID = 'confirm-dialog-title';
const MESSAGE_ID = 'confirm-dialog-message';

@Component({
  selector: 'app-confirm-dialog',
  imports: [Button],
  templateUrl: './confirm-dialog.html',
  styleUrl: './confirm-dialog.scss',
  host: { '(click)': 'cancelOnBackdrop($event)' },
})
export class ConfirmDialog {
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly document = inject(DOCUMENT);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly cancelButton = viewChild('cancelButton', {
    read: ElementRef<HTMLButtonElement>,
  });
  private returnFocusTo: HTMLElement | null = null;

  protected readonly request = this.confirmDialog.request;
  protected readonly titleId = TITLE_ID;
  protected readonly messageId = MESSAGE_ID;
  protected readonly labelledBy = computed(() => (this.request()?.title ? TITLE_ID : MESSAGE_ID));
  protected readonly describedBy = computed(() => (this.request()?.title ? MESSAGE_ID : null));

  constructor() {
    afterRenderEffect({
      write: () => this.syncDialog(this.confirmDialog.isOpen()),
    });
  }

  protected confirm(): void {
    this.confirmDialog.resolve(true);
  }

  protected cancel(): void {
    this.confirmDialog.resolve(false);
  }

  protected cancelOnBackdrop(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) {
      this.cancel();
    }
  }

  private syncDialog(shouldBeOpen: boolean): void {
    const dialog = this.dialog().nativeElement;
    if (shouldBeOpen === dialog.open) {
      return;
    }
    if (shouldBeOpen) {
      this.show(dialog);
    } else {
      this.hide(dialog);
    }
  }

  private show(dialog: HTMLDialogElement): void {
    const activeElement = this.document.activeElement;
    this.returnFocusTo = activeElement instanceof HTMLElement ? activeElement : null;
    dialog.showModal();
    this.cancelButton()?.nativeElement.focus();
  }

  private hide(dialog: HTMLDialogElement): void {
    dialog.close();
    if (this.returnFocusTo?.isConnected) {
      this.returnFocusTo.focus();
    }
    this.returnFocusTo = null;
  }
}
