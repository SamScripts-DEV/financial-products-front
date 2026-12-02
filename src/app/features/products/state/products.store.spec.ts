import { TestBed } from '@angular/core/testing';
import { AppError } from '../../../core/errors/app-error.model';
import { Product } from '../domain/product.model';
import { ProductsStore } from './products.store';

function buildProduct(id: string, name: string, description = 'Producto financiero'): Product {
  return {
    id,
    name,
    description,
    logo: 'https://example.com/logo.png',
    dateRelease: '2026-12-02',
    dateRevision: '2027-12-02',
  };
}

describe('ProductsStore', () => {
  const credit = buildProduct('trj-crd', 'Tarjeta Crédito');
  const debit = buildProduct('trj-deb', 'Tarjeta Débito');
  const savings = buildProduct('aho-001', 'Cuenta de ahorro', 'Ahorro con interés mensual');
  const serverError: AppError = { kind: 'server', status: 500, message: 'Error del servidor' };

  let store: ProductsStore;

  beforeEach(() => {
    store = TestBed.inject(ProductsStore);
    store.setAll([credit, debit, savings]);
  });

  it('should keep the current products while loading', () => {
    store.startLoading();

    expect(store.status()).toBe('loading');
    expect(store.products()).toEqual([credit, debit, savings]);
  });

  it('should keep the current products when loading fails', () => {
    store.setError(serverError);

    expect(store.status()).toBe('error');
    expect(store.error()).toEqual(serverError);
    expect(store.products()).toEqual([credit, debit, savings]);
  });

  it('should clear the error when products load', () => {
    store.setError(serverError);

    store.setAll([credit]);

    expect(store.status()).toBe('success');
    expect(store.error()).toBeNull();
  });

  it.each([
    ['credito', ['trj-crd']],
    ['TARJETA', ['trj-crd', 'trj-deb']],
    ['interes', ['aho-001']],
    ['', ['trj-crd', 'trj-deb', 'aho-001']],
  ])('should filter by %p ignoring case and accents', (query, expectedIds) => {
    store.setQuery(query);

    expect(store.filteredProducts().map(({ id }) => id)).toEqual(expectedIds);
    expect(store.resultsCount()).toBe(expectedIds.length);
  });

  it('should limit the visible products to the page size', () => {
    const products = Array.from({ length: 12 }, (_, index) =>
      buildProduct(`id-${index}`, `Producto ${index}`),
    );
    store.setAll(products);

    store.setPageSize(10);

    expect(store.visibleProducts()).toHaveLength(10);
    expect(store.resultsCount()).toBe(12);
  });

  it('should replace an existing product without mutating the previous list', () => {
    const previous = store.products();
    const updated = { ...credit, name: 'Tarjeta Platinum' };

    store.upsert(updated);

    expect(store.products()).toEqual([updated, debit, savings]);
    expect(store.products()).not.toBe(previous);
    expect(previous).toEqual([credit, debit, savings]);
  });

  it('should append a new product', () => {
    const created = buildProduct('nuevo', 'Producto nuevo');

    store.upsert(created);

    expect(store.products()).toEqual([credit, debit, savings, created]);
  });

  it('should remove a product by id', () => {
    store.removeById('trj-deb');

    expect(store.products()).toEqual([credit, savings]);
  });

  it('should restore a previous snapshot', () => {
    const snapshot = store.snapshot();
    store.removeById('trj-crd');

    store.restore(snapshot);

    expect(store.products()).toEqual([credit, debit, savings]);
  });
});
