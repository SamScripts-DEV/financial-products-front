import { Component, ElementRef, afterRenderEffect, input, model, viewChild } from '@angular/core';
import { Button } from '../button/button';

let nextSheetId = 0;

@Component({
  selector: 'app-bottom-sheet',
  imports: [Button],
  templateUrl: './bottom-sheet.html',
  styleUrl: './bottom-sheet.scss',
  host: { '(click)': 'closeOnBackdrop($event)' },
})
export class BottomSheet {
  readonly open = model(false);
  readonly heading = input.required<string>();
  readonly closeLabel = input('Cancelar');

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly headingId = `bottom-sheet-heading-${nextSheetId++}`;

  constructor() {
    afterRenderEffect({
      write: () => this.syncDialog(this.open()),
    });
  }

  protected close(): void {
    this.open.set(false);
  }

  protected closeOnBackdrop(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) {
      this.close();
    }
  }

  private syncDialog(shouldBeOpen: boolean): void {
    const dialog = this.dialog().nativeElement;
    if (shouldBeOpen === dialog.open) {
      return;
    }
    if (shouldBeOpen) {
      dialog.showModal();
    } else {
      dialog.close();
    }
  }
}
