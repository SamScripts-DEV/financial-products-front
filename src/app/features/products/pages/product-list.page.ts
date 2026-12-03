import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  viewChild,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ConfirmDialogService } from '../../../core/dialog/confirm-dialog.service';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { PageSizeSelect } from '../components/page-size-select/page-size-select';
import { ProductCardList } from '../components/product-card-list/product-card-list';
import { ProductSearch } from '../components/product-search/product-search';
import { ProductTable } from '../components/product-table/product-table';
import { ProductsFacade } from '../state/products.facade';
import { Button } from '../../../shared/ui/button/button';
import { Product } from '../domain/product.model';
import { PRODUCT_CREATE_URL, productEditCommands } from '../product-urls';

function removalMessage(product: Product): string {
  return `¿Estás seguro de eliminar el producto ${product.name}?`;
}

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
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly injector = inject(Injector);
  private readonly heading = viewChild.required<ElementRef<HTMLHeadingElement>>('heading');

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

  protected async removeProduct(product: Product): Promise<void> {
    const confirmed = await this.confirmDialog.open({ message: removalMessage(product) });
    if (!confirmed) {
      return;
    }
    this.facade.remove(product.id);
    afterNextRender(() => this.heading().nativeElement.focus({ preventScroll: true }), {
      injector: this.injector,
    });
  }
}
