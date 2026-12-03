import { Component, computed, input, output } from '@angular/core';
import { DisplayDatePipe } from '../../../../shared/pipes/display-date.pipe';
import { Avatar } from '../../../../shared/ui/avatar/avatar';
import { Skeleton } from '../../../../shared/ui/skeleton/skeleton';
import { Product } from '../../domain/product.model';
import { DEFAULT_PAGE_SIZE } from '../../state/page-size';
import { ProductRowMenu } from '../product-row-menu/product-row-menu';

@Component({
  selector: 'app-product-card-list',
  imports: [Avatar, DisplayDatePipe, ProductRowMenu, Skeleton],
  template: `
    <ul class="product-cards" aria-label="Productos financieros" [attr.aria-busy]="loading()">
      @if (loading()) {
        @for (row of placeholderRows(); track row) {
          <li class="product-card" aria-hidden="true">
            <app-skeleton width="40px" height="40px" shape="circle" />
            <div class="product-card__body">
              <app-skeleton width="60%" />
              <app-skeleton width="90%" height="0.75rem" />
              <app-skeleton width="50%" height="0.75rem" />
            </div>
          </li>
        }
      } @else {
        @for (product of products(); track product.id) {
          <li class="product-card">
            <app-avatar [src]="product.logo" [name]="product.name" />
            <div class="product-card__body">
              <h2 class="product-card__title" [title]="product.name">{{ product.name }}</h2>
              <p class="product-card__description" [title]="product.description">
                {{ product.description }}
              </p>
              <dl class="product-card__dates">
                <div>
                  <dt>Liberación</dt>
                  <dd>{{ product.dateRelease | displayDate }}</dd>
                </div>
                <div>
                  <dt>Reestructuración</dt>
                  <dd>{{ product.dateRevision | displayDate }}</dd>
                </div>
              </dl>
            </div>
            <div class="product-card__menu">
              @defer (on idle) {
                <app-product-row-menu
                  presentation="sheet"
                  [product]="product"
                  (edit)="edit.emit($event)"
                  (remove)="remove.emit($event)"
                />
              } @placeholder {
                <span class="product-card__menu-placeholder" aria-hidden="true"></span>
              }
            </div>
          </li>
        }
      }
    </ul>
  `,
  styles: `
    @use 'abstracts' as *;

    :host {
      display: block;

      @include respond-to('md') {
        display: none;
      }
    }

    .product-cards {
      display: flex;
      flex-direction: column;
      gap: space(3);
      padding: 0;
      margin: 0;
      list-style: none;
    }

    .product-card {
      display: flex;
      gap: space(3);
      padding: space(4);
      border: 1px solid token('color-border-default');
      border-radius: var(--radius-md);
      background: token('surface-card');
    }

    .product-card__body {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: space(1);
      min-inline-size: 0;
    }

    .product-card__title {
      font-size: var(--font-size-md);

      @include truncate;
    }

    .product-card__description {
      color: token('color-text-muted');
      font-size: var(--font-size-sm);

      @include truncate;
    }

    .product-card__menu {
      flex-shrink: 0;
      align-self: flex-start;
      margin-block-start: calc(-1 * #{space(2)});
      margin-inline-end: calc(-1 * #{space(2)});
    }

    .product-card__menu-placeholder {
      display: block;
      inline-size: var(--size-touch);
      block-size: var(--size-touch);
    }

    .product-card__dates {
      display: flex;
      flex-wrap: wrap;
      gap: space(1) space(4);
      margin: space(1) 0 0;
      font-size: var(--font-size-xs);

      dt {
        color: token('color-text-muted');
      }

      dd {
        margin: 0;
        font-weight: var(--font-weight-medium);
      }
    }
  `,
})
export class ProductCardList {
  readonly products = input.required<readonly Product[]>();
  readonly loading = input(false);
  readonly skeletonRows = input<number>(DEFAULT_PAGE_SIZE);
  readonly edit = output<Product>();
  readonly remove = output<Product>();

  protected readonly placeholderRows = computed(() =>
    Array.from({ length: this.skeletonRows() }, (_, index) => index),
  );
}
