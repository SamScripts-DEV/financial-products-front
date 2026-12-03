import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ProductForm } from '../components/product-form/product-form';
import { Product } from '../domain/product.model';
import { ProductsFacade } from '../state/products.facade';
import { RouterLink } from '@angular/router';
import { BackLink } from '../../../shared/ui/back-link/back-link';
import { PRODUCTS_URL } from '../product-urls';

@Component({
  selector: 'app-product-create-page',
  imports: [ProductForm, BackLink, RouterLink],
  templateUrl: './product-create.page.html',
  styleUrl: './product-create.page.scss',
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
