import {
  ComponentFixture,
  DeferBlockBehavior,
  DeferBlockState,
  TestBed,
} from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Observable, Subject, of, throwError } from 'rxjs';
import { ConfirmDialogService } from '../../../core/dialog/confirm-dialog.service';
import { AppError } from '../../../core/errors/app-error.model';
import { ERROR_MESSAGES } from '../../../core/errors/http-error.mapper';
import { Product } from '../domain/product.model';
import { ProductRepository } from '../domain/product.repository';
import { ProductsFacade } from '../state/products.facade';
import { ProductListPage } from './product-list.page';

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

describe('ProductListPage', () => {
  const credit = buildProduct('trj-crd', 'Tarjeta Crédito');
  const debit = buildProduct('trj-deb', 'Tarjeta Débito');
  const serverError: AppError = { kind: 'server', status: 500, message: ERROR_MESSAGES.server };

  let repository: jest.Mocked<ProductRepository>;
  let fixture: ComponentFixture<ProductListPage>;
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
      deferBlockBehavior: DeferBlockBehavior.Manual,
      providers: [provideRouter([]), { provide: ProductRepository, useValue: repository }],
    });
  });

  async function render(products$: Observable<readonly Product[]>): Promise<void> {
    repository.getAll.mockReturnValue(products$);
    fixture = TestBed.createComponent(ProductListPage);
    host = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  }

  function findButton(name: string): HTMLButtonElement | undefined {
    return Array.from(host.querySelectorAll('button')).find(
      (button) => button.textContent?.trim() === name,
    );
  }

  async function chooseFirstRowAction(action: string): Promise<void> {
    const [firstRowMenu] = await fixture.getDeferBlocks();
    await firstRowMenu.render(DeferBlockState.Complete);
    host.querySelector<HTMLButtonElement>('[aria-label="Acciones de Tarjeta Crédito"]')!.click();
    await fixture.whenStable();
    findButton(action)!.click();
    await fixture.whenStable();
  }

  it('should list the products with the results count', async () => {
    await render(of([credit, debit]));

    expect(host.querySelector('[role="status"]')?.textContent?.trim()).toBe('2 Resultados');
    expect(host.querySelectorAll('tbody tr')).toHaveLength(2);
  });

  it('should show skeletons during the first load', async () => {
    await render(new Subject<readonly Product[]>());

    expect(host.querySelector('[aria-busy="true"]')).not.toBeNull();
  });

  it('should show the error state and retry', async () => {
    await render(throwError(() => serverError));

    expect(host.querySelector('[role="alert"]')?.textContent).toContain(serverError.message);
    expect(findButton('Reintentar')?.classList).toContain('button');

    repository.getAll.mockReturnValue(of([credit]));
    findButton('Reintentar')?.click();
    await fixture.whenStable();

    expect(host.querySelector('[role="alert"]')).toBeNull();
    expect(host.querySelectorAll('tbody tr')).toHaveLength(1);
  });

  it('should offer to clear a search without results', async () => {
    await render(of([credit]));
    const facade = TestBed.inject(ProductsFacade);
    facade.setQuery('inexistente');
    await fixture.whenStable();

    expect(host.textContent).toContain('Sin resultados para "inexistente"');

    findButton('Limpiar búsqueda')?.click();
    await fixture.whenStable();

    expect(facade.query()).toBe('');
    expect(host.querySelectorAll('tbody tr')).toHaveLength(1);
  });

  it('should invite to add the first product when the list is empty', async () => {
    await render(of([]));

    expect(host.textContent).toContain('Aún no hay productos');
    expect(host.querySelector('[role="status"]')?.textContent?.trim()).toBe('0 Resultados');
  });

  it('should change the page size from the footer', async () => {
    await render(of([credit, debit]));
    const select = host.querySelector<HTMLSelectElement>('select')!;

    select.value = '10';
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();

    expect(TestBed.inject(ProductsFacade).pageSize()).toBe(10);
  });

  it('should navigate to the edit page from a row menu', async () => {
    await render(of([credit, debit]));
    const navigate = jest.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    await chooseFirstRowAction('Editar');

    expect(navigate).toHaveBeenCalledWith(['/products', 'trj-crd', 'edit']);
  });

  it('should not remove the product when the confirmation is cancelled', async () => {
    await render(of([credit, debit]));
    const open = jest.spyOn(TestBed.inject(ConfirmDialogService), 'open').mockResolvedValue(false);

    await chooseFirstRowAction('Eliminar');

    expect(open).toHaveBeenCalledWith({
      message: '¿Estás seguro de eliminar el producto Tarjeta Crédito?',
    });
    expect(repository.remove).not.toHaveBeenCalled();
    expect(host.querySelectorAll('tbody tr')).toHaveLength(2);
  });

  it('should remove the confirmed product and move focus to the page heading', async () => {
    await render(of([credit, debit]));
    jest.spyOn(TestBed.inject(ConfirmDialogService), 'open').mockResolvedValue(true);
    repository.remove.mockReturnValue(of(undefined));

    await chooseFirstRowAction('Eliminar');

    expect(repository.remove).toHaveBeenCalledWith('trj-crd');
    expect(host.querySelectorAll('tbody tr')).toHaveLength(1);
    expect(document.activeElement).toBe(host.querySelector('h1'));
  });

  it('should link the add buttons to the create page', async () => {
    await render(of([]));

    const links = Array.from(host.querySelectorAll('a')).map((link) => link.getAttribute('href'));

    expect(links).toEqual(['/products/new', '/products/new']);
  });
});
