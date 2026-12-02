import { computed, Service, signal } from '@angular/core';
import { Product } from '../domain/product.model';
import { AppError } from '../../../core/errors/app-error.model';
import { DEFAULT_PAGE_SIZE, PageSize } from './page-size';
import { normalizeText } from '../../../shared/utils/text.utils';

export type LoadStatus = 'idle' | 'loading' | 'success' | 'error';

@Service()
export class ProductsStore {
  private readonly productsState = signal<readonly Product[]>([]);
  private readonly statusState = signal<LoadStatus>('idle');
  private readonly errorState = signal<AppError | null>(null);
  private readonly queryState = signal('');
  private readonly pageSizeState = signal<PageSize>(DEFAULT_PAGE_SIZE);

  readonly products = this.productsState.asReadonly();
  readonly status = this.statusState.asReadonly();
  readonly error = this.errorState.asReadonly();
  readonly query = this.queryState.asReadonly();
  readonly pageSize = this.pageSizeState.asReadonly();

  readonly filteredProducts = computed(() => {
    const query = normalizeText(this.queryState());
    const products = this.productsState();
    return query ? products.filter((product) => matchesQuery(product, query)) : products;
  });

  readonly resultsCount = computed(() => this.filteredProducts().length);

  readonly visibleProducts = computed(() => this.filteredProducts().slice(0, this.pageSizeState()));

  startLoading(): void {
    this.statusState.set('loading');
    this.errorState.set(null);
  }

  setAll(products: readonly Product[]): void {
    this.productsState.set(products);
    this.statusState.set('success');
    this.errorState.set(null);
  }

  setError(error: AppError): void {
    this.errorState.set(error);
    this.statusState.set('error');
  }

  setQuery(query: string): void {
    this.queryState.set(query);
  }

  setPageSize(pageSize: PageSize): void {
    this.pageSizeState.set(pageSize);
  }

  upsert(product: Product): void {
    this.productsState.update((products) =>
      products.some(({ id }) => id === product.id)
        ? products.map((current) => (current.id === product.id ? product : current))
        : [...products, product],
    );
  }

  removeById(id: string): void {
    this.productsState.update((products) => products.filter((product) => product.id !== id));
  }

  snapshot(): readonly Product[] {
    return this.productsState();
  }

  restore(snapshot: readonly Product[]): void {
    this.productsState.set(snapshot);
  }
}

function matchesQuery(product: Product, normalizedQuery: string): boolean {
  return [product.name, product.description].some((text) =>
    normalizeText(text).includes(normalizedQuery),
  );
}
