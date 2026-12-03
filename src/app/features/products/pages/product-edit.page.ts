import { Component, computed, effect, inject, input, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { Button } from '../../../shared/ui/button/button';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { FormCard } from '../../../shared/ui/form-card/form-card';
import { ProductForm } from '../components/product-form/product-form';
import { Product } from '../domain/product.model';
import { PRODUCTS_URL } from '../product-urls';
import { ProductsFacade } from '../state/products.facade';

@Component({
  selector: 'app-product-edit-page',
  imports: [Button, EmptyState, FormCard, ProductForm],
  template: `
    <app-form-card heading="Formulario de Edición" [backUrl]="productsUrl">
      @if (product(); as product) {
        <app-product-form
          mode="edit"
          [initialValue]="product"
          [idVerifier]="facade.verifyId"
          (submitted)="update($event)"
        />
      } @else if (facade.blockingError(); as error) {
        <app-empty-state
          variant="error"
          heading="No pudimos cargar el producto"
          [description]="error.message"
        >
          <button type="button" app-button (click)="facade.retry()">Reintentar</button>
        </app-empty-state>
      } @else {
        <p class="product-edit__loading" role="status">Cargando producto…</p>
      }
    </app-form-card>
  `,
  styles: `
    @use 'abstracts' as *;

    .product-edit__loading {
      padding-block: space(8);
      color: token('color-text-muted');
      text-align: center;
    }
  `,
})
export class ProductEditPage {
  readonly id = input.required<string>();

  protected readonly facade = inject(ProductsFacade);
  private readonly router = inject(Router);

  protected readonly productsUrl = PRODUCTS_URL;
  protected readonly product = computed(() => this.facade.findProduct(this.id()), {
    equal: isSameProduct,
  });
  private readonly isMissing = computed(() => this.facade.hasLoaded() && !this.product());

  constructor() {
    this.facade.loadIfEmpty();
    effect(() => {
      if (this.isMissing()) {
        untracked(() => this.leaveMissingProduct());
      }
    });
  }

  protected async update(product: Product): Promise<void> {
    this.facade.update(product);
    await this.router.navigateByUrl(PRODUCTS_URL);
  }

  private async leaveMissingProduct(): Promise<void> {
    this.facade.notifyProductNotFound();
    await this.router.navigateByUrl(PRODUCTS_URL, { replaceUrl: true });
  }
}

function isSameProduct(current?: Product, next?: Product): boolean {
  return current?.id === next?.id;
}
