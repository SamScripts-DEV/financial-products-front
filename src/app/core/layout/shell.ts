import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ConfirmDialog } from '../dialog/confirm-dialog';
import { ConfirmDialogService } from '../dialog/confirm-dialog.service';
import { ToastContainer } from '../notifications/toast-container';
import { Header } from './header';

@Component({
  selector: 'app-shell',
  imports: [ConfirmDialog, Header, RouterOutlet, ToastContainer],
  template: `
    <app-header />
    <main class="shell__main container">
      <router-outlet />
    </main>
    <app-toast-container />
    @defer (when confirmDialog.isOpen()) {
      <app-confirm-dialog />
    }
  `,
  styles: `
    @use 'abstracts' as *;

    .shell__main {
      padding-block: space(12);
    }
  `,
})
export class Shell {
  protected readonly confirmDialog = inject(ConfirmDialogService);
}
