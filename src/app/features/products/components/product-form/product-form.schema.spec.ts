import { ApplicationRef, Injector, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { of, Subject, throwError } from 'rxjs';
import { ProductRepository } from '../../domain/product.repository';
import {
  createProductSchema,
  ID_VERIFICATION_DEBOUNCE_MS,
  PRODUCT_FORM_MESSAGES,
  ProductFormMode,
  ProductFormValue,
} from './product-form.schema';

const TODAY = '2026-12-02';

const VALID_VALUE: ProductFormValue = {
  id: 'trj-crd',
  name: 'Tarjeta Crédito',
  description: 'Tarjeta de consumo bajo la modalidad de crédito',
  logo: 'https://example.com/logo.png',
  dateRelease: TODAY,
};

interface ErrorSource {
  errors(): readonly { readonly message?: string }[];
}

function messagesOf(state: ErrorSource): (string | undefined)[] {
  return state.errors().map((error) => error.message);
}

async function settleVerification(): Promise<void> {
  const appRef = TestBed.inject(ApplicationRef);
  await appRef.whenStable();
  await new Promise((resolve) => setTimeout(resolve, ID_VERIFICATION_DEBOUNCE_MS));
  await appRef.whenStable();
}

describe('createProductSchema', () => {
  let repository: jest.Mocked<ProductRepository>;

  beforeEach(() => {
    repository = {
      getAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
      verifyId: jest.fn(),
    };
    repository.verifyId.mockReturnValue(of(false));
  });

  function createForm(overrides: Partial<ProductFormValue> = {}, mode: ProductFormMode = 'create') {
    const model = signal<ProductFormValue>({ ...VALID_VALUE, ...overrides });
    const productSchema = createProductSchema({ mode, repository, today: () => TODAY });
    return form(model, productSchema, { injector: TestBed.inject(Injector) });
  }

  describe('synchronous rules', () => {
    it.each<keyof ProductFormValue>(['id', 'name', 'description', 'logo', 'dateRelease'])(
      'should require %s',
      (field) => {
        const productForm = createForm({ [field]: '' });

        expect(messagesOf(productForm[field]())).toEqual([PRODUCT_FORM_MESSAGES.required]);
      },
    );

    it.each(['ab', 'abcdefghijk'])('should reject the id %s by length', (id) => {
      const productForm = createForm({ id });

      expect(messagesOf(productForm.id())).toEqual([PRODUCT_FORM_MESSAGES.invalidId]);
    });

    it.each([
      ['name', 'abcd', 'Mínimo 5 caracteres'],
      ['name', 'a'.repeat(101), 'Máximo 100 caracteres'],
      ['description', 'a'.repeat(9), 'Mínimo 10 caracteres'],
      ['description', 'a'.repeat(201), 'Máximo 200 caracteres'],
    ] as const)('should reject the %s with %#', (field, value, message) => {
      const productForm = createForm({ [field]: value });

      expect(messagesOf(productForm[field]())).toEqual([message]);
    });

    it.each([
      ['id', 'abc'],
      ['id', 'a'.repeat(10)],
      ['name', 'a'.repeat(5)],
      ['name', 'a'.repeat(100)],
      ['description', 'a'.repeat(10)],
      ['description', 'a'.repeat(200)],
    ] as const)('should accept the %s at the length limit %#', (field, value) => {
      const productForm = createForm({ [field]: value });

      expect(productForm[field]().errors()).toEqual([]);
    });

    it.each([
      ['yesterday', '2026-12-01', [PRODUCT_FORM_MESSAGES.releaseBeforeToday]],
      ['today', '2026-12-02', []],
      ['tomorrow', '2026-12-03', []],
    ])('should validate a release date of %s', (_label, dateRelease, messages) => {
      const productForm = createForm({ dateRelease });

      expect(messagesOf(productForm.dateRelease())).toEqual(messages);
    });
  });

  describe('id availability', () => {
    it('should accept a free id', async () => {
      const productForm = createForm();
      await settleVerification();

      expect(repository.verifyId).toHaveBeenCalledWith('trj-crd');
      expect(productForm().valid()).toBe(true);
    });

    it('should reject an existing id', async () => {
      repository.verifyId.mockReturnValue(of(true));
      const productForm = createForm();
      await settleVerification();

      expect(messagesOf(productForm.id())).toEqual([PRODUCT_FORM_MESSAGES.idTaken]);
    });

    it('should report a failed verification', async () => {
      repository.verifyId.mockReturnValue(throwError(() => new Error('Network down')));
      const productForm = createForm();
      await settleVerification();

      expect(messagesOf(productForm.id())).toEqual([PRODUCT_FORM_MESSAGES.idVerificationFailed]);
    });

    it('should stay pending until the repository answers', async () => {
      const answer = new Subject<boolean>();
      repository.verifyId.mockReturnValue(answer);
      const productForm = createForm();
      TestBed.tick();

      expect(repository.verifyId).toHaveBeenCalledWith('trj-crd');
      expect(productForm.id().pending()).toBe(true);
      expect(productForm().valid()).toBe(false);

      answer.next(false);
      answer.complete();
      await TestBed.inject(ApplicationRef).whenStable();

      expect(productForm.id().pending()).toBe(false);
      expect(productForm.id().valid()).toBe(true);
    });

    it('should not verify an id that fails the length rule', async () => {
      createForm({ id: 'ab' });
      await settleVerification();

      expect(repository.verifyId).not.toHaveBeenCalled();
    });

    it('should verify only the last id typed within the debounce window', async () => {
      const productForm = createForm();
      await settleVerification();
      repository.verifyId.mockClear();

      productForm.id().value.set('abc');
      productForm.id().value.set('abcd');
      productForm.id().value.set('abcde');
      await settleVerification();

      expect(repository.verifyId).toHaveBeenCalledTimes(1);
      expect(repository.verifyId).toHaveBeenCalledWith('abcde');
    });
  });

  describe('edit mode', () => {
    it('should disable the id and skip its verification', async () => {
      repository.verifyId.mockReturnValue(of(true));
      const productForm = createForm({}, 'edit');
      await settleVerification();

      expect(productForm.id().disabled()).toBe(true);
      expect(repository.verifyId).not.toHaveBeenCalled();
      expect(productForm().valid()).toBe(true);
    });
  });
});
