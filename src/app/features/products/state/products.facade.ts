import { Service, computed, inject } from '@angular/core';
import { toAppError } from '../../../core/errors/http-error.mapper';
import { ToastService } from '../../../core/notifications/toast.service';
import { ProductRepository } from '../domain/product.repository';
import { PageSize } from './page-size';
import { ProductsStore } from './products.store';
import { Observable, firstValueFrom } from 'rxjs';
import { Product } from '../domain/product.model';

export const PRODUCT_CREATED_MESSAGE = 'Producto agregado correctamente.';
export const PRODUCT_UPDATED_MESSAGE = 'Producto actualizado correctamente.';
export const PRODUCT_NOT_FOUND_MESSAGE = 'El producto que buscas no existe.';
export const PRODUCT_REMOVED_MESSAGE = 'Producto eliminado correctamente.';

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
  readonly hasLoaded = computed(() => this.store.status() === 'success');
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

  loadIfEmpty(): void {
    if (!this.hasProducts()) {
      this.load();
    }
  }

  findProduct(id: string): Product | undefined {
    return this.store.products().find((product) => product.id === id);
  }

  notifyProductNotFound(): void {
    this.toastService.error(PRODUCT_NOT_FOUND_MESSAGE);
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

  update(product: Product): void {
    const snapshot = this.store.snapshot();
    this.store.upsert(product);
    this.repository.update(product).subscribe({
      next: (updated) => this.confirmUpdate(updated),
      error: (error: unknown) => this.rollback(snapshot, error),
    });
  }

  remove(id: string): void {
    const snapshot = this.store.snapshot();
    this.store.removeById(id);
    this.repository.remove(id).subscribe({
      next: () => this.toastService.success(PRODUCT_REMOVED_MESSAGE),
      error: (error: unknown) => this.rollback(snapshot, error),
    });
  }

  private confirmUpdate(updated: Product): void {
    this.store.upsert(updated);
    this.toastService.success(PRODUCT_UPDATED_MESSAGE);
  }

  private rollback(snapshot: readonly Product[], error: unknown): void {
    this.store.restore(snapshot);
    this.toastService.error(toAppError(error).message);
  }

  private handleLoadError(error: unknown): void {
    const appError = toAppError(error);
    this.store.setError(appError);
    this.toastService.error(appError.message);
  }
}
