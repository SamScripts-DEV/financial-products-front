import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastContainer } from '../notifications/toast-container';
import { Header } from './header';

@Component({
  selector: 'app-shell',
  imports: [Header, RouterOutlet, ToastContainer],
  template: `
    <app-header />
    <main class="shell__main container">
      <router-outlet />
    </main>
    <app-toast-container />
  `,
  styles: `
    @use 'abstracts' as *;

    .shell__main {
      padding-block: space(12);
    }
  `,
})
export class Shell {}
