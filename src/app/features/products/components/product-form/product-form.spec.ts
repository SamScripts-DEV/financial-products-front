import { ApplicationRef, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Observable, of } from 'rxjs';
import { Product } from '../../domain/product.model';
import { ID_PENDING_HINT, ProductForm } from './product-form';
import {
  ID_VERIFICATION_DEBOUNCE_MS,
  PRODUCT_FORM_MESSAGES,
  ProductFormMode,
} from './product-form.schema';

const PRODUCT: Product = {
  id: 'trj-crd',
  name: 'Tarjeta Crédito',
  description: 'Tarjeta de consumo bajo la modalidad de crédito',
  logo: 'https://example.com/logo.png',
  dateRelease: '2099-01-15',
  dateRevision: '2100-01-15',
};

@Component({
  imports: [ProductForm],
  template: `
    <app-product-form
      [idVerifier]="verifyId"
      [initialValue]="initialValue()"
      [mode]="mode()"
      [busy]="busy()"
      (submitted)="submitted.push($event)"
    />
  `,
})
class ProductFormHost {
  readonly verifyId = jest.fn<Observable<boolean>, [string]>(() => of(false));
  readonly initialValue = signal<Product | null>(null);
  readonly mode = signal<ProductFormMode>('create');
  readonly busy = signal(false);
  readonly submitted: Product[] = [];
}

describe('ProductForm', () => {
  let fixture: ComponentFixture<ProductFormHost>;
  let host: ProductFormHost;
  let element: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(ProductFormHost);
    host = fixture.componentInstance;
    element = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  function inputById(id: string): HTMLInputElement {
    return element.querySelector(`#${id}`) as HTMLInputElement;
  }

  function buttonByText(text: string): HTMLButtonElement {
    return Array.from(element.querySelectorAll('button')).find(
      (button) => button.textContent?.trim() === text,
    ) as HTMLButtonElement;
  }

  async function type(id: string, value: string): Promise<void> {
    const input = inputById(id);
    input.value = value;
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
  }

  async function settleVerification(): Promise<void> {
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, ID_VERIFICATION_DEBOUNCE_MS));
    await TestBed.inject(ApplicationRef).whenStable();
    await fixture.whenStable();
  }

  async function submit(): Promise<void> {
    element.querySelector('form')?.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
  }

  async function fillValidProduct(): Promise<void> {
    await type('product-id', PRODUCT.id);
    await type('product-name', PRODUCT.name);
    await type('product-description', PRODUCT.description);
    await type('product-logo', PRODUCT.logo);
    await type('product-date-release', PRODUCT.dateRelease);
    await settleVerification();
  }

  function errorText(id: string): string | undefined {
    return element.querySelector(`#${id}-error`)?.textContent?.trim();
  }

  it('should hide errors until the field is touched', async () => {
    expect(element.querySelector('.labeled-field__error')).toBeNull();

    await type('product-name', 'abc');

    expect(errorText('product-name')).toBe('Mínimo 5 caracteres');
    expect(element.querySelector('#product-name-hint')?.textContent).toBe('3/100');
  });

  it('should derive the revision date one year after the release', async () => {
    await type('product-date-release', '2099-01-15');

    const revision = inputById('product-date-revision');

    expect(revision.value).toBe('2100-01-15');
    expect(revision.disabled).toBe(true);
  });

  it('should emit the product with its revision date when valid', async () => {
    await fillValidProduct();
    await submit();

    expect(host.verifyId).toHaveBeenCalledWith(PRODUCT.id);
    expect(host.submitted).toEqual([PRODUCT]);
  });

  it('should reveal every error and focus the first invalid field on an invalid submit', async () => {
    await submit();

    expect(host.submitted).toEqual([]);
    expect(errorText('product-id')).toBe(PRODUCT_FORM_MESSAGES.required);
    expect(errorText('product-date-release')).toBe(PRODUCT_FORM_MESSAGES.required);
    expect(document.activeElement).toBe(inputById('product-id'));
    expect(buttonByText('Enviar').getAttribute('aria-disabled')).toBe('true');
  });

  it('should show an existing id error', async () => {
    host.verifyId.mockReturnValue(of(true));
    await type('product-id', 'trj-crd');
    await settleVerification();

    expect(errorText('product-id')).toBe(PRODUCT_FORM_MESSAGES.idTaken);
  });

  it('should show the pending hint and block submit while verifying', async () => {
    const input = inputById('product-id');
    input.value = 'trj-crd';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(element.querySelector('#product-id-hint')?.textContent).toBe(ID_PENDING_HINT);
    expect(buttonByText('Enviar').disabled).toBe(true);
  });

  it('should clear every field on reset in create mode', async () => {
    await type('product-name', 'abc');
    buttonByText('Reiniciar').click();
    await fixture.whenStable();

    expect(inputById('product-name').value).toBe('');
    expect(element.querySelector('.labeled-field__error')).toBeNull();
  });

  it('should lock the buttons while busy', async () => {
    host.busy.set(true);
    await fixture.whenStable();

    expect(buttonByText('Enviar').disabled).toBe(true);
    expect(buttonByText('Enviar').getAttribute('aria-busy')).toBe('true');
    expect(buttonByText('Reiniciar').disabled).toBe(true);
  });

  describe('edit mode', () => {
    beforeEach(async () => {
      host.mode.set('edit');
      host.initialValue.set(PRODUCT);
      await fixture.whenStable();
    });

    it('should load the product with the id disabled', () => {
      expect(inputById('product-id').value).toBe(PRODUCT.id);
      expect(inputById('product-id').disabled).toBe(true);
      expect(inputById('product-name').value).toBe(PRODUCT.name);
    });

    it('should restore the original values on reset', async () => {
      await type('product-name', 'Otro nombre');
      buttonByText('Reiniciar').click();
      await fixture.whenStable();

      expect(inputById('product-name').value).toBe(PRODUCT.name);
    });

    it('should emit without verifying the id', async () => {
      await submit();

      expect(host.verifyId).not.toHaveBeenCalled();
      expect(host.submitted).toEqual([PRODUCT]);
    });

    it('should accept an already released product while its date is unchanged', async () => {
      const released = { ...PRODUCT, dateRelease: '2020-01-15', dateRevision: '2021-01-15' };
      host.initialValue.set(released);
      await fixture.whenStable();

      await submit();

      expect(host.submitted).toEqual([released]);
    });

    it('should reject moving an already released product to another past date', async () => {
      host.initialValue.set({ ...PRODUCT, dateRelease: '2020-01-15', dateRevision: '2021-01-15' });
      await fixture.whenStable();

      await type('product-date-release', '2020-02-01');

      expect(errorText('product-date-release')).toBe(PRODUCT_FORM_MESSAGES.releaseBeforeToday);
    });
  });
});
