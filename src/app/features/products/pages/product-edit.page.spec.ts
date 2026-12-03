import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Observable, Subject, of, throwError } from 'rxjs';
import { AppError } from '../../../core/errors/app-error.model';
import { ERROR_MESSAGES } from '../../../core/errors/http-error.mapper';
import { ToastService } from '../../../core/notifications/toast.service';
import { Product } from '../domain/product.model';
import { ProductRepository } from '../domain/product.repository';
import { PRODUCTS_URL } from '../product-urls';
import { PRODUCT_NOT_FOUND_MESSAGE, ProductsFacade } from '../state/products.facade';
import { ProductEditPage } from './product-edit.page';

const CREDIT: Product = {
  id: 'trj-crd',
  name: 'Tarjeta Crédito',
  description: 'Tarjeta de consumo bajo la modalidad de crédito',
  logo: 'https://example.com/logo.png',
  dateRelease: '2025-06-01',
  dateRevision: '2026-06-01',
};

const DEBIT: Product = { ...CREDIT, id: 'trj-deb', name: 'Tarjeta Débito' };

describe('ProductEditPage', () => {
  const serverError: AppError = { kind: 'server', status: 500, message: ERROR_MESSAGES.server };

  let repository: jest.Mocked<ProductRepository>;
  let navigateByUrl: jest.SpyInstance;
  let fixture: ComponentFixture<ProductEditPage>;
  let host: HTMLElement;

  beforeEach(() => {
    repository = {
      getAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
      verifyId: jest.fn(),
    };
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: ProductRepository, useValue: repository }],
    });
    navigateByUrl = jest.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
  });

  async function render(products$: Observable<readonly Product[]>, id = CREDIT.id): Promise<void> {
    repository.getAll.mockReturnValue(products$);
    fixture = TestBed.createComponent(ProductEditPage);
    fixture.componentRef.setInput('id', id);
    host = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  }

  function inputById(id: string): HTMLInputElement | null {
    return host.querySelector<HTMLInputElement>(`#${id}`);
  }

  it('should load the products and open the product with its id locked', async () => {
    await render(of([CREDIT, DEBIT]));

    expect(host.querySelector('h1')?.textContent?.trim()).toBe('Formulario de Edición');
    expect(inputById('product-id')?.value).toBe(CREDIT.id);
    expect(inputById('product-id')?.disabled).toBe(true);
    expect(inputById('product-name')?.value).toBe(CREDIT.name);
  });

  it('should reuse the products already in the store', async () => {
    repository.getAll.mockReturnValue(of([CREDIT]));
    TestBed.inject(ProductsFacade).load();

    await render(of([CREDIT]));

    expect(repository.getAll).toHaveBeenCalledTimes(1);
    expect(inputById('product-name')?.value).toBe(CREDIT.name);
  });

  it('should show a loading status until the products arrive', async () => {
    const products$ = new Subject<readonly Product[]>();
    await render(products$);

    expect(host.querySelector('[role="status"]')?.textContent).toContain('Cargando producto');
    expect(inputById('product-id')).toBeNull();

    products$.next([CREDIT]);
    await fixture.whenStable();

    expect(inputById('product-id')?.value).toBe(CREDIT.id);
  });

  it('should update optimistically and go back to the list', async () => {
    repository.update.mockReturnValue(new Subject<Product>());
    await render(of([CREDIT]));
    const name = inputById('product-name')!;
    name.value = 'Tarjeta Crédito Oro';
    name.dispatchEvent(new Event('input'));

    host.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();

    const updated = { ...CREDIT, name: 'Tarjeta Crédito Oro' };
    expect(repository.update).toHaveBeenCalledWith(updated);
    expect(TestBed.inject(ProductsFacade).findProduct(CREDIT.id)).toEqual(updated);
    expect(navigateByUrl).toHaveBeenCalledWith(PRODUCTS_URL);
  });

  it('should notify and leave when the product does not exist', async () => {
    await render(of([DEBIT]));

    expect(TestBed.inject(ToastService).toasts()).toEqual([
      expect.objectContaining({ type: 'error', message: PRODUCT_NOT_FOUND_MESSAGE }),
    ]);
    expect(navigateByUrl).toHaveBeenCalledWith(PRODUCTS_URL, { replaceUrl: true });
  });

  it('should offer a retry when the products cannot be loaded', async () => {
    await render(throwError(() => serverError));

    expect(host.querySelector('[role="alert"]')?.textContent).toContain(serverError.message);

    repository.getAll.mockReturnValue(of([CREDIT]));
    host.querySelector<HTMLButtonElement>('[role="alert"] button')!.click();
    await fixture.whenStable();

    expect(inputById('product-id')?.value).toBe(CREDIT.id);
    expect(navigateByUrl).not.toHaveBeenCalled();
  });
});
