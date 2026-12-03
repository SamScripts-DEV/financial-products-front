import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ProductForm } from '../components/product-form/product-form';
import { Product } from '../domain/product.model';
import { ProductsFacade } from '../state/products.facade';
import { FormCard } from '../../../shared/ui/form-card/form-card';
import { PRODUCTS_URL } from '../product-urls';

@Component({
  selector: 'app-product-create-page',
  imports: [FormCard, ProductForm],
  templateUrl: './product-create.page.html',
})
export class ProductCreatePage {
  protected readonly facade = inject(ProductsFacade);
  private readonly router = inject(Router);

  protected readonly saving = signal(false);
  protected readonly productsUrl = PRODUCTS_URL;

  protected async create(product: Product): Promise<void> {
    this.saving.set(true);
    const created = await this.facade.create(product);

    if (!created) {
      this.saving.set(false);
      return;
    }

    await this.router.navigateByUrl(PRODUCTS_URL);
  }
}
