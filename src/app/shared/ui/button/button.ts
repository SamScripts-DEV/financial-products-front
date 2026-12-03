import { Component, input } from '@angular/core';

export type ButtonVariant = 'primary' | 'secondary';

@Component({
  selector: 'button[app-button], a[app-button]',
  host: {
    class: 'button',
    '[class.button--secondary]': "variant() === 'secondary'",
    '[class.button--loading]': 'loading()',
    '[attr.aria-busy]': 'loading() || null',
  },
  template: `
    @if (loading()) {
      <span class="button__spinner" aria-hidden="true"></span>
    }
    <ng-content />
  `,
  styles: `
    @use 'abstracts' as *;

    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: space(2);
      min-block-size: var(--size-touch);
      min-inline-size: 96px;
      padding-inline: space(6);
      border: 0;
      border-radius: var(--radius-md);
      background: token('color-action-primary');
      color: token('color-action-primary-text');
      font: inherit;
      font-size: var(--font-size-sm);
      font-weight: var(--font-weight-bold);
      text-decoration: none;
      cursor: pointer;
      transition:
        background-color var(--duration-fast),
        opacity var(--duration-fast);

      &:not(:disabled, [aria-disabled='true']):hover {
        background: token('color-action-primary-hover');
      }

      @include focus-ring;
    }

    :host(.button--secondary) {
      background: token('color-action-secondary');
      color: token('color-action-secondary-text');

      &:not(:disabled, [aria-disabled='true']):hover {
        background: token('color-action-secondary-hover');
      }
    }

    :host(:disabled),
    :host([aria-disabled='true']) {
      opacity: 0.5;
      cursor: not-allowed;
    }

    :host(.button--loading) {
      opacity: 1;
      cursor: progress;
    }

    .button__spinner {
      inline-size: 1em;
      block-size: 1em;
      border: 2px solid currentColor;
      border-inline-end-color: transparent;
      border-radius: var(--radius-full);
      animation: button-spin calc(var(--duration-slow) * 2.5) linear infinite;
    }

    @keyframes button-spin {
      to {
        rotate: 1turn;
      }
    }
  `,
})
export class Button {
  readonly variant = input<ButtonVariant>('primary');
  readonly loading = input(false);
}
