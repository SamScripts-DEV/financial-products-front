import { Component, ViewEncapsulation, computed, input } from '@angular/core';

@Component({
  selector: 'app-labeled-field',
  encapsulation: ViewEncapsulation.None,
  host: { class: 'labeled-field' },
  template: `
    <label class="labeled-field__label" [for]="controlId()">{{ label() }}</label>
    <ng-content />
    <div class="labeled-field__messages">
      @if (hasError()) {
        <p class="labeled-field__error" [id]="errorId()">{{ error() }}</p>
      }
      @if (hasHint()) {
        <p class="labeled-field__hint" [id]="hintId()">{{ hint() }}</p>
      }
    </div>
  `,
  styles: `
    @use 'abstracts' as *;

    .labeled-field {
      display: flex;
      flex-direction: column;
      gap: space(1);
    }

    .labeled-field__label {
      margin-block-end: space(1);
      color: token('color-text-default');
      font-size: var(--font-size-sm);
      font-weight: var(--font-weight-bold);
    }

    .labeled-field:has(.labeled-field__control:disabled) .labeled-field__label {
      color: token('color-text-disabled');
    }

    .labeled-field__control {
      inline-size: 100%;
      min-block-size: var(--size-touch);
      padding-inline: space(3);
      border: 1px solid token('color-border-control');
      border-radius: var(--radius-sm);
      background: token('surface-card');
      color: token('color-text-default');
      font: inherit;
      font-size: var(--font-size-sm);
      transition: border-color var(--duration-fast);

      @include focus-ring;

      &--invalid {
        border-color: token('color-border-error');
      }

      &:disabled {
        border-color: token('color-border-default');
        background: token('surface-disabled');
        color: token('color-text-disabled');
        cursor: not-allowed;
      }
    }

    .labeled-field__messages {
      display: flex;
      gap: space(2);
      min-block-size: calc(var(--font-size-xs) * 1.5);
      font-size: var(--font-size-xs);
      line-height: 1.5;
    }

    .labeled-field__error {
      color: token('color-text-error');
    }

    .labeled-field__hint {
      margin-inline-start: auto;
      color: token('color-text-muted');
    }
  `,
})
export class LabeledField {
  readonly label = input.required<string>();
  readonly controlId = input.required<string>();
  readonly error = input('');
  readonly hint = input('');

  readonly hasError = computed(() => this.error().length > 0);
  readonly describedBy = computed(() => {
    const ids = [this.hasError() ? this.errorId() : '', this.hasHint() ? this.hintId() : ''].filter(
      (id) => id.length > 0,
    );
    return ids.length > 0 ? ids.join(' ') : null;
  });

  protected readonly hasHint = computed(() => this.hint().length > 0);
  protected readonly errorId = computed(() => `${this.controlId()}-error`);
  protected readonly hintId = computed(() => `${this.controlId()}-hint`);
}
