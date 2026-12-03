import {
  ComponentFixture,
  DeferBlockBehavior,
  DeferBlockState,
  TestBed,
} from '@angular/core/testing';
import { Product } from '../../domain/product.model';
import { ProductCardList } from './product-card-list';

describe('ProductCardList', () => {
  const product: Product = {
    id: 'trj-crd',
    name: 'Tarjeta Crédito',
    description: 'Tarjeta de consumo bajo la modalidad de crédito',
    logo: 'https://example.com/logo.png',
    dateRelease: '2026-12-02',
    dateRevision: '2027-12-02',
  };

  let fixture: ComponentFixture<ProductCardList>;
  let host: HTMLElement;

  beforeAll(() => {
    HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement): void {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function (this: HTMLDialogElement): void {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    };
  });

  beforeEach(async () => {
    TestBed.configureTestingModule({ deferBlockBehavior: DeferBlockBehavior.Manual });
    fixture = TestBed.createComponent(ProductCardList);
    host = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('products', [product]);
    await fixture.whenStable();
  });

  it('should render a card per product with its dates', () => {
    const cards = host.querySelectorAll('[aria-label="Productos financieros"] > li');

    expect(cards).toHaveLength(1);
    expect(cards[0].querySelector('h3')?.textContent).toBe('Tarjeta Crédito');
    expect(cards[0].textContent).toContain('02/12/2026');
    expect(cards[0].textContent).toContain('02/12/2027');
  });

  async function chooseCardAction(label: string): Promise<void> {
    const [menuBlock] = await fixture.getDeferBlocks();
    await menuBlock.render(DeferBlockState.Complete);
    host.querySelector<HTMLButtonElement>('[aria-label="Acciones de Tarjeta Crédito"]')!.click();
    await fixture.whenStable();
    const buttons = Array.from(host.querySelectorAll<HTMLButtonElement>('dialog button'));
    buttons.find((button) => button.textContent?.trim() === label)!.click();
    await fixture.whenStable();
  }

  it('should reserve the actions space until the card menu loads', () => {
    expect(host.querySelector('.product-card__menu-placeholder')).not.toBeNull();
    expect(host.querySelector('[aria-haspopup="dialog"]')).toBeNull();
  });

  it('should forward the edit action from the bottom sheet', async () => {
    const edited: Product[] = [];
    fixture.componentInstance.edit.subscribe((value) => edited.push(value));

    await chooseCardAction('Editar');

    expect(edited).toEqual([product]);
  });

  it('should forward the remove action from the bottom sheet', async () => {
    const removed: Product[] = [];
    fixture.componentInstance.remove.subscribe((value) => removed.push(value));

    await chooseCardAction('Eliminar');

    expect(removed).toEqual([product]);
  });

  it('should render hidden skeleton cards while loading', async () => {
    fixture.componentRef.setInput('loading', true);
    fixture.componentRef.setInput('skeletonRows', 2);
    await fixture.whenStable();

    const cards = Array.from(host.querySelectorAll('li'));

    expect(cards).toHaveLength(2);
    expect(cards.every((card) => card.getAttribute('aria-hidden') === 'true')).toBe(true);
    expect(host.textContent).not.toContain('Tarjeta Crédito');
  });
});
