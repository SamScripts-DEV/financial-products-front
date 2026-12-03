import { Component, input } from '@angular/core';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import { Subject, debounceTime } from 'rxjs';

export const SEARCH_DEBOUNCE_MS = 300;

@Component({
  selector: 'app-product-search',
  template: `
    <input
      #field
      class="product-search"
      type="search"
      placeholder="Search..."
      aria-label="Buscar productos"
      autocomplete="off"
      [value]="query()"
      (input)="typed$.next(field.value)"
    />
  `,
  styles: `
    @use 'abstracts' as *;

    :host {
      display: block;
      inline-size: 100%;

      @include respond-to('md') {
        inline-size: 240px;
      }
    }

    .product-search {
      inline-size: 100%;
      min-block-size: var(--size-touch);
      padding-inline: space(3);
      border: 1px solid token('color-border-strong');
      border-radius: var(--radius-md);
      background: token('surface-card');
      color: token('color-text-default');
      font: inherit;
      font-size: var(--font-size-sm);

      &::placeholder {
        color: token('color-text-muted');
      }

      @include focus-ring;
    }
  `,
})
export class ProductSearch {
  readonly query = input('');

  protected readonly typed$ = new Subject<string>();

  readonly search = outputFromObservable(this.typed$.pipe(debounceTime(SEARCH_DEBOUNCE_MS)));
}
