import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { PageSizeSelect } from '../components/page-size-select/page-size-select';
import { ProductCardList } from '../components/product-card-list/product-card-list';
import { ProductSearch } from '../components/product-search/product-search';
import { ProductTable } from '../components/product-table/product-table';
import { ProductsFacade } from '../state/products.facade';
import { Button } from '../../../shared/ui/button/button';
import { Product } from '../domain/product.model';
import { PRODUCT_CREATE_URL, productEditCommands } from '../product-urls';

@Component({
  selector: 'app-product-list-page',
  imports: [
    EmptyState,
    PageSizeSelect,
    ProductCardList,
    ProductSearch,
    ProductTable,
    RouterLink,
    Button,
  ],
  templateUrl: './product-list.page.html',
  styleUrl: './product-list.page.scss',
})
export class ProductListPage {
  protected readonly facade = inject(ProductsFacade);
  private readonly router = inject(Router);

  protected readonly createUrl = PRODUCT_CREATE_URL;

  protected readonly showProducts = computed(
    () => this.facade.isInitialLoading() || this.facade.resultsCount() > 0,
  );

  protected readonly resultsLabel = computed(() => {
    const count = this.facade.resultsCount();
    return `${count} ${count === 1 ? 'Resultado' : 'Resultados'}`;
  });

  protected readonly noResultsHeading = computed(
    () => `Sin resultados para "${this.facade.query()}"`,
  );

  constructor() {
    this.facade.load();
  }

  protected clearSearch(): void {
    this.facade.setQuery('');
  }

  protected async editProduct(product: Product): Promise<void> {
    await this.router.navigate(productEditCommands(product.id));
  }
}
