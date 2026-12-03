import { Service, computed, inject } from '@angular/core';
import { toAppError } from '../../../core/errors/http-error.mapper';
import { ToastService } from '../../../core/notifications/toast.service';
import { ProductRepository } from '../domain/product.repository';
import { PageSize } from './page-size';
import { ProductsStore } from './products.store';
import { Observable, firstValueFrom } from 'rxjs';
import { Product } from '../domain/product.model';

export const PRODUCT_CREATED_MESSAGE = 'Producto agregado correctamente.';

@Service()
export class ProductsFacade {
  private readonly store = inject(ProductsStore);
  private readonly repository = inject(ProductRepository);
  private readonly toastService = inject(ToastService);

  readonly visibleProducts = this.store.visibleProducts;
  readonly resultsCount = this.store.resultsCount;
  readonly query = this.store.query;
  readonly pageSize = this.store.pageSize;

  readonly hasProducts = computed(() => this.store.products().length > 0);
  readonly isLoading = computed(() => this.store.status() === 'loading');
  readonly isInitialLoading = computed(() => this.isLoading() && !this.hasProducts());
  readonly blockingError = computed(() => (this.hasProducts() ? null : this.store.error()));
  readonly verifyId = (id: string): Observable<boolean> => this.repository.verifyId(id);

  load(): void {
    if (this.isLoading()) {
      return;
    }
    this.store.startLoading();
    this.repository.getAll().subscribe({
      next: (products) => this.store.setAll(products),
      error: (error: unknown) => this.handleLoadError(error),
    });
  }

  retry(): void {
    this.load();
  }

  setQuery(query: string): void {
    this.store.setQuery(query);
  }

  setPageSize(pageSize: PageSize): void {
    this.store.setPageSize(pageSize);
  }

  async create(product: Product): Promise<boolean> {
    try {
      const created = await firstValueFrom(this.repository.create(product));
      this.store.upsert(created);
      this.toastService.success(PRODUCT_CREATED_MESSAGE);
      return true;
    } catch (error: unknown) {
      this.toastService.error(toAppError(error).message);
      return false;
    }
  }

  private handleLoadError(error: unknown): void {
    const appError = toAppError(error);
    this.store.setError(appError);
    this.toastService.error(appError.message);
  }
}
