import { NgOptimizedImage } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-header',
  imports: [NgOptimizedImage],
  template: `
    <header class="header">
      <img
        class="header__logo"
        ngSrc="images/bp-logo.png"
        alt="Banco Pichincha"
        width="200"
        height="42"
        priority
      />
    </header>
  `,
  styles: `
    @use 'abstracts' as *;

    .header {
      display: flex;
      justify-content: center;
      align-items: center;
      padding-block: space(4);
      background: token('surface-card');
    }
  `,
})
export class Header {}
