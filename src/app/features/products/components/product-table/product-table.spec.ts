import {
  ComponentFixture,
  DeferBlockBehavior,
  DeferBlockState,
  TestBed,
} from '@angular/core/testing';
import { Product } from '../../domain/product.model';
import { ProductTable } from './product-table';

describe('ProductTable', () => {
  const product: Product = {
    id: 'trj-crd',
    name: 'Tarjeta Crédito',
    description: 'Tarjeta de consumo bajo la modalidad de crédito',
    logo: 'https://example.com/logo.png',
    dateRelease: '2026-12-02',
    dateRevision: '2027-12-02',
  };

  let fixture: ComponentFixture<ProductTable>;
  let host: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({ deferBlockBehavior: DeferBlockBehavior.Manual });
    fixture = TestBed.createComponent(ProductTable);
    host = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('products', [product]);
    await fixture.whenStable();
  });

  function bodyRows(): NodeListOf<HTMLTableRowElement> {
    return host.querySelectorAll('tbody tr');
  }

  it('should render a row per product with formatted dates', () => {
    const [row] = Array.from(bodyRows());

    expect(bodyRows()).toHaveLength(1);
    expect(row.textContent).toContain('Tarjeta Crédito');
    expect(row.textContent).toContain('02/12/2026');
    expect(row.textContent).toContain('02/12/2027');
    expect(row.querySelector('[aria-label="Logo de Tarjeta Crédito"]')).not.toBeNull();
  });

  async function chooseRowAction(label: string): Promise<void> {
    const [menuBlock] = await fixture.getDeferBlocks();
    await menuBlock.render(DeferBlockState.Complete);
    host.querySelector<HTMLButtonElement>('[aria-label="Acciones de Tarjeta Crédito"]')!.click();
    await fixture.whenStable();
    const items = Array.from(host.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'));
    items.find((item) => item.textContent?.trim() === label)!.click();
    await fixture.whenStable();
  }

  it('should reserve the actions space until the row menu loads', () => {
    expect(host.querySelector('.product-table__menu-placeholder')).not.toBeNull();
    expect(host.querySelector('[aria-haspopup="menu"]')).toBeNull();
  });

  it('should forward the edit action of a row', async () => {
    const edited: Product[] = [];
    fixture.componentInstance.edit.subscribe((value) => edited.push(value));

    await chooseRowAction('Editar');

    expect(edited).toEqual([product]);
  });

  it('should forward the remove action of a row', async () => {
    const removed: Product[] = [];
    fixture.componentInstance.remove.subscribe((value) => removed.push(value));

    await chooseRowAction('Eliminar');

    expect(removed).toEqual([product]);
  });

  it('should expose the full text of truncated cells as title', () => {
    expect(host.querySelector(`[title="${product.description}"]`)).not.toBeNull();
  });

  it('should explain the columns with tooltips', () => {
    expect(host.querySelectorAll('thead [role="tooltip"]')).toHaveLength(3);
  });

  it('should render hidden skeleton rows while loading', async () => {
    fixture.componentRef.setInput('loading', true);
    fixture.componentRef.setInput('skeletonRows', 3);
    await fixture.whenStable();

    const rows = Array.from(bodyRows());

    expect(rows).toHaveLength(3);
    expect(rows.every((row) => row.getAttribute('aria-hidden') === 'true')).toBe(true);
    expect(host.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(host.textContent).not.toContain('Tarjeta Crédito');
  });
});
