import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Product } from '../../domain/product.model';
import { ProductRowMenu, RowMenuPresentation } from './product-row-menu';

describe('ProductRowMenu', () => {
  const product: Product = {
    id: 'trj-crd',
    name: 'Tarjeta Crédito',
    description: 'Tarjeta de consumo bajo la modalidad de crédito',
    logo: 'https://example.com/logo.png',
    dateRelease: '2026-12-02',
    dateRevision: '2027-12-02',
  };

  let fixture: ComponentFixture<ProductRowMenu>;
  let host: HTMLElement;
  let edited: Product[];
  let removed: Product[];

  beforeAll(() => {
    HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement): void {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function (this: HTMLDialogElement): void {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    };
  });

  async function setup(presentation: RowMenuPresentation): Promise<void> {
    fixture = TestBed.createComponent(ProductRowMenu);
    fixture.componentRef.setInput('product', product);
    fixture.componentRef.setInput('presentation', presentation);
    edited = [];
    removed = [];
    fixture.componentInstance.edit.subscribe((value) => edited.push(value));
    fixture.componentInstance.remove.subscribe((value) => removed.push(value));
    await fixture.whenStable();
    host = fixture.nativeElement as HTMLElement;
  }

  function trigger(): HTMLButtonElement {
    return host.querySelector<HTMLButtonElement>('[aria-label="Acciones de Tarjeta Crédito"]')!;
  }

  function action(label: string): HTMLButtonElement {
    const buttons = Array.from(host.querySelectorAll<HTMLButtonElement>('button'));
    return buttons.find((button) => button.textContent?.trim() === label)!;
  }

  async function click(element: HTMLElement): Promise<void> {
    element.click();
    await fixture.whenStable();
  }

  describe('as dropdown', () => {
    beforeEach(() => setup('dropdown'));

    it('should render a menu button labelled with the product name', () => {
      expect(trigger().getAttribute('aria-haspopup')).toBe('menu');
      expect(host.querySelector('dialog')).toBeNull();
    });

    it('should emit edit with the product', async () => {
      await click(trigger());
      await click(action('Editar'));

      expect(edited).toEqual([product]);
      expect(removed).toEqual([]);
    });

    it('should emit remove with the product', async () => {
      await click(trigger());
      await click(action('Eliminar'));

      expect(removed).toEqual([product]);
      expect(edited).toEqual([]);
    });
  });

  describe('as bottom sheet', () => {
    beforeEach(() => setup('sheet'));

    function dialog(): HTMLDialogElement {
      return host.querySelector('dialog')!;
    }

    it('should open a sheet titled with the product name', async () => {
      expect(trigger().getAttribute('aria-haspopup')).toBe('dialog');
      expect(trigger().getAttribute('aria-expanded')).toBe('false');

      await click(trigger());

      expect(dialog().open).toBe(true);
      expect(trigger().getAttribute('aria-expanded')).toBe('true');
      expect(dialog().querySelector('h2')?.textContent?.trim()).toBe('Tarjeta Crédito');
    });

    it('should emit edit and close the sheet', async () => {
      await click(trigger());
      await click(action('Editar'));

      expect(edited).toEqual([product]);
      expect(dialog().open).toBe(false);
    });

    it('should emit remove and mark it as a destructive action', async () => {
      await click(trigger());

      expect(action('Eliminar').classList).toContain('product-row-menu__action--danger');

      await click(action('Eliminar'));

      expect(removed).toEqual([product]);
      expect(dialog().open).toBe(false);
    });
  });
});
