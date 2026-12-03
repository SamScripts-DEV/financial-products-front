import { TestBed } from '@angular/core/testing';
import { Subject, of, throwError, firstValueFrom } from 'rxjs';
import { AppError } from '../../../core/errors/app-error.model';
import { ERROR_MESSAGES } from '../../../core/errors/http-error.mapper';
import { ToastService } from '../../../core/notifications/toast.service';
import { Product } from '../domain/product.model';
import { ProductRepository } from '../domain/product.repository';
import {
  ProductsFacade,
  PRODUCT_CREATED_MESSAGE,
  PRODUCT_NOT_FOUND_MESSAGE,
  PRODUCT_REMOVED_MESSAGE,
  PRODUCT_UPDATED_MESSAGE,
} from './products.facade';

function buildProduct(id: string, name: string): Product {
  return {
    id,
    name,
    description: 'Producto financiero',
    logo: 'https://example.com/logo.png',
    dateRelease: '2026-12-02',
    dateRevision: '2027-12-02',
  };
}

describe('ProductsFacade', () => {
  const credit = buildProduct('trj-crd', 'Tarjeta Crédito');
  const debit = buildProduct('trj-deb', 'Tarjeta Débito');
  const serverError: AppError = { kind: 'server', status: 500, message: ERROR_MESSAGES.server };

  let facade: ProductsFacade;
  let repository: jest.Mocked<ProductRepository>;
  let toastService: ToastService;

  beforeEach(() => {
    repository = {
      getAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
      verifyId: jest.fn(),
    };
    TestBed.configureTestingModule({
      providers: [{ provide: ProductRepository, useValue: repository }],
    });
    facade = TestBed.inject(ProductsFacade);
    toastService = TestBed.inject(ToastService);
  });

  it('should load the products', () => {
    repository.getAll.mockReturnValue(of([credit, debit]));

    facade.load();

    expect(facade.visibleProducts()).toEqual([credit, debit]);
    expect(facade.resultsCount()).toBe(2);
    expect(facade.isLoading()).toBe(false);
  });

  it('should flag the initial load while there are no products', () => {
    repository.getAll.mockReturnValue(new Subject<readonly Product[]>());

    facade.load();

    expect(facade.isLoading()).toBe(true);
    expect(facade.isInitialLoading()).toBe(true);
  });

  it('should keep showing the cached products while refreshing', () => {
    repository.getAll
      .mockReturnValueOnce(of([credit]))
      .mockReturnValueOnce(new Subject<readonly Product[]>());
    facade.load();

    facade.load();

    expect(facade.isLoading()).toBe(true);
    expect(facade.isInitialLoading()).toBe(false);
    expect(facade.visibleProducts()).toEqual([credit]);
  });

  it('should ignore a load while another one is in progress', () => {
    repository.getAll.mockReturnValue(new Subject<readonly Product[]>());

    facade.load();
    facade.load();

    expect(repository.getAll).toHaveBeenCalledTimes(1);
  });

  it('should expose a blocking error and notify it when the first load fails', () => {
    repository.getAll.mockReturnValue(throwError(() => serverError));

    facade.load();

    expect(facade.blockingError()).toEqual(serverError);
    expect(toastService.toasts()).toEqual([
      expect.objectContaining({ type: 'error', message: serverError.message }),
    ]);
  });

  it('should keep the cached products and only notify when a refresh fails', () => {
    repository.getAll
      .mockReturnValueOnce(of([credit]))
      .mockReturnValueOnce(throwError(() => serverError));
    facade.load();

    facade.load();

    expect(facade.blockingError()).toBeNull();
    expect(facade.visibleProducts()).toEqual([credit]);
    expect(toastService.toasts()).toHaveLength(1);
  });

  it('should use the unknown message for unexpected errors', () => {
    repository.getAll.mockReturnValue(throwError(() => new Error('boom')));

    facade.load();

    expect(facade.blockingError()?.message).toBe(ERROR_MESSAGES.unknown);
  });

  it('should load again on retry', () => {
    repository.getAll
      .mockReturnValueOnce(throwError(() => serverError))
      .mockReturnValueOnce(of([credit]));
    facade.load();

    facade.retry();

    expect(facade.blockingError()).toBeNull();
    expect(facade.visibleProducts()).toEqual([credit]);
  });

  it('should filter and limit the products through the store', () => {
    repository.getAll.mockReturnValue(of([credit, debit]));
    facade.load();

    facade.setQuery('debito');
    facade.setPageSize(10);

    expect(facade.query()).toBe('debito');
    expect(facade.pageSize()).toBe(10);
    expect(facade.visibleProducts()).toEqual([debit]);
  });

  describe('product lookup', () => {
    it('should load only when the store is empty', () => {
      repository.getAll.mockReturnValue(of([credit]));

      facade.loadIfEmpty();
      facade.loadIfEmpty();

      expect(repository.getAll).toHaveBeenCalledTimes(1);
      expect(facade.hasLoaded()).toBe(true);
    });

    it('should not report as loaded before the first load succeeds', () => {
      repository.getAll.mockReturnValue(new Subject<readonly Product[]>());

      facade.loadIfEmpty();

      expect(facade.hasLoaded()).toBe(false);
    });

    it('should find a product by id ignoring the search filter', () => {
      repository.getAll.mockReturnValue(of([credit, debit]));
      facade.load();
      facade.setQuery('debito');

      expect(facade.findProduct('trj-crd')).toEqual(credit);
      expect(facade.findProduct('missing')).toBeUndefined();
    });

    it('should notify a missing product', () => {
      facade.notifyProductNotFound();

      expect(toastService.toasts()).toEqual([
        expect.objectContaining({ type: 'error', message: PRODUCT_NOT_FOUND_MESSAGE }),
      ]);
    });
  });

  describe('create', () => {
    it('should add the created product and notify success', async () => {
      repository.create.mockReturnValue(of(credit));

      const created = await facade.create(credit);

      expect(created).toBe(true);
      expect(repository.create).toHaveBeenCalledWith(credit);
      expect(facade.visibleProducts()).toEqual([credit]);
      expect(toastService.toasts()).toEqual([
        expect.objectContaining({ type: 'success', message: PRODUCT_CREATED_MESSAGE }),
      ]);
    });

    it('should store the product returned by the api', async () => {
      const normalized = { ...credit, name: 'Tarjeta Crédito Oro' };
      repository.create.mockReturnValue(of(normalized));

      await facade.create(credit);

      expect(facade.visibleProducts()).toEqual([normalized]);
    });

    it('should keep the store untouched and notify the error when it fails', async () => {
      const badRequest: AppError = {
        kind: 'badRequest',
        status: 400,
        message: ERROR_MESSAGES.badRequest,
      };
      repository.getAll.mockReturnValue(of([debit]));
      repository.create.mockReturnValue(throwError(() => badRequest));
      facade.load();

      const created = await facade.create(credit);

      expect(created).toBe(false);
      expect(facade.visibleProducts()).toEqual([debit]);
      expect(toastService.toasts()).toEqual([
        expect.objectContaining({ type: 'error', message: ERROR_MESSAGES.badRequest }),
      ]);
    });
  });

  describe('update', () => {
    const renamed = { ...credit, name: 'Tarjeta Crédito Oro' };

    beforeEach(() => {
      repository.getAll.mockReturnValue(of([credit, debit]));
      facade.load();
    });

    it('should apply the change before the api answers', () => {
      repository.update.mockReturnValue(new Subject<Product>());

      facade.update(renamed);

      expect(repository.update).toHaveBeenCalledWith(renamed);
      expect(facade.visibleProducts()).toEqual([renamed, debit]);
      expect(toastService.toasts()).toEqual([]);
    });

    it('should keep the product returned by the api and notify success', () => {
      const normalized = { ...renamed, description: 'Descripción normalizada' };
      repository.update.mockReturnValue(of(normalized));

      facade.update(renamed);

      expect(facade.visibleProducts()).toEqual([normalized, debit]);
      expect(toastService.toasts()).toEqual([
        expect.objectContaining({ type: 'success', message: PRODUCT_UPDATED_MESSAGE }),
      ]);
    });

    it('should roll back and notify the error when the api fails', () => {
      const response = new Subject<Product>();
      repository.update.mockReturnValue(response);
      facade.update(renamed);

      response.error(serverError);

      expect(facade.visibleProducts()).toEqual([credit, debit]);
      expect(toastService.toasts()).toEqual([
        expect.objectContaining({ type: 'error', message: serverError.message }),
      ]);
    });
  });

  describe('remove', () => {
    const savings = buildProduct('cta-aho', 'Cuenta Ahorro');

    beforeEach(() => {
      repository.getAll.mockReturnValue(of([credit, debit, savings]));
      facade.load();
    });

    it('should remove the product before the api answers', () => {
      repository.remove.mockReturnValue(new Subject<void>());

      facade.remove(debit.id);

      expect(repository.remove).toHaveBeenCalledWith(debit.id);
      expect(facade.visibleProducts()).toEqual([credit, savings]);
      expect(toastService.toasts()).toEqual([]);
    });

    it('should notify success when the api confirms', () => {
      repository.remove.mockReturnValue(of(undefined));

      facade.remove(debit.id);

      expect(facade.visibleProducts()).toEqual([credit, savings]);
      expect(toastService.toasts()).toEqual([
        expect.objectContaining({ type: 'success', message: PRODUCT_REMOVED_MESSAGE }),
      ]);
    });

    it.each<AppError>([
      serverError,
      { kind: 'notFound', status: 404, message: ERROR_MESSAGES.notFound },
      { kind: 'unauthorized', status: 401, message: ERROR_MESSAGES.unauthorized },
    ])('should restore the product in place and notify a $status error', (error) => {
      const response = new Subject<void>();
      repository.remove.mockReturnValue(response);
      facade.remove(debit.id);

      response.error(error);

      expect(facade.visibleProducts()).toEqual([credit, debit, savings]);
      expect(toastService.toasts()).toEqual([
        expect.objectContaining({ type: 'error', message: error.message }),
      ]);
    });
  });

  it('should delegate the id verification to the repository', async () => {
    repository.verifyId.mockReturnValue(of(true));

    const exists = await firstValueFrom(facade.verifyId('trj-crd'));

    expect(exists).toBe(true);
    expect(repository.verifyId).toHaveBeenCalledWith('trj-crd');
  });
});
