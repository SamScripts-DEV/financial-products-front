import { Component } from '@angular/core';

@Component({
  selector: 'a[app-back-link]',
  host: { class: 'back-link' },
  template: `
    <svg class="back-link__icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M15 18l-6-6 6-6" />
    </svg>
    <ng-content />
  `,
  styles: `
    @use 'abstracts' as *;

    :host {
      display: inline-flex;
      align-items: center;
      gap: space(1);
      min-block-size: var(--size-touch);
      padding-inline-end: space(2);
      border-radius: var(--radius-sm);
      color: token('color-brand');
      font-size: var(--font-size-sm);
      font-weight: var(--font-weight-bold);
      text-decoration: none;

      &:hover {
        text-decoration: underline;
      }

      @include focus-ring;
    }

    .back-link__icon {
      inline-size: space(5);
      block-size: space(5);
      fill: none;
      stroke: currentColor;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
  `,
})
export class BackLink {}
