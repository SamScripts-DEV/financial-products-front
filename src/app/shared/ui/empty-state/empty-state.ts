import { Component, computed, input } from '@angular/core';

export type EmptyStateVariant = 'empty' | 'error';

@Component({
  selector: 'app-empty-state',
  template: `
    <div class="empty-state" [attr.role]="isError() ? 'alert' : null">
      @if (isError()) {
        <svg
          class="empty-state__icon empty-state__icon--error"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7.5v5.5M12 16.5v.5" />
        </svg>
      } @else {
        <svg class="empty-state__icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" />
          <path d="m20 20-4.5-4.5" />
        </svg>
      }
      <h2 class="empty-state__heading">{{ heading() }}</h2>
      @if (description()) {
        <p class="empty-state__description">{{ description() }}</p>
      }
      <div class="empty-state__actions">
        <ng-content />
      </div>
    </div>
  `,
  styles: `
    @use 'abstracts' as *;

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: space(2);
      padding: space(10) space(4);
      text-align: center;
    }

    .empty-state__icon {
      inline-size: space(12);
      block-size: space(12);
      fill: none;
      stroke: token('color-icon-muted');
      stroke-width: 1.5;
      stroke-linecap: round;

      &--error {
        stroke: token('color-text-error');
      }
    }

    .empty-state__heading {
      font-size: var(--font-size-md);
    }

    .empty-state__description {
      max-inline-size: 40ch;
      color: token('color-text-muted');
      font-size: var(--font-size-sm);
    }

    .empty-state__actions:not(:empty) {
      margin-block-start: space(2);
    }
  `,
})
export class EmptyState {
  readonly heading = input.required<string>();
  readonly description = input('');
  readonly variant = input<EmptyStateVariant>('empty');

  protected readonly isError = computed(() => this.variant() === 'error');
}
