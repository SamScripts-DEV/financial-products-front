import { Component, model } from '@angular/core';
import { DEFAULT_PAGE_SIZE, PAGE_SIZE_OPTIONS, PageSize } from '../../state/page-size';

@Component({
  selector: 'app-page-size-select',
  template: `
    <span class="page-size">
      <select
        #field
        class="page-size__select"
        aria-label="Registros por página"
        (change)="select(field.value)"
      >
        @for (option of options; track option) {
          <option [value]="option" [selected]="option === size()">{{ option }}</option>
        }
      </select>
      <svg class="page-size__chevron" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 10h10l-5 5z" />
      </svg>
    </span>
  `,
  styles: `
    @use 'abstracts' as *;

    .page-size {
      position: relative;
      display: inline-flex;
    }

    .page-size__select {
      min-inline-size: 72px;
      min-block-size: var(--size-touch);
      padding-inline: space(4) space(8);
      border: 1px solid token('color-border-strong');
      border-radius: var(--radius-md);
      background: token('surface-card');
      color: token('color-text-default');
      font: inherit;
      font-size: var(--font-size-sm);
      appearance: none;
      cursor: pointer;

      @include focus-ring;
    }

    .page-size__chevron {
      position: absolute;
      inset-block-start: 50%;
      inset-inline-end: space(2);
      inline-size: space(5);
      block-size: space(5);
      fill: token('color-text-default');
      translate: 0 -50%;
      pointer-events: none;
    }
  `,
})
export class PageSizeSelect {
  readonly size = model<PageSize>(DEFAULT_PAGE_SIZE);

  protected readonly options = PAGE_SIZE_OPTIONS;

  protected select(value: string): void {
    const size = PAGE_SIZE_OPTIONS.find((option) => String(option) === value);
    if (size) {
      this.size.set(size);
    }
  }
}
