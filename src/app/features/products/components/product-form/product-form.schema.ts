import { rxResource } from '@angular/core/rxjs-interop';
import {
  disabled,
  maxLength,
  minLength,
  required,
  schema,
  Schema,
  SchemaPath,
  validate,
  validateAsync,
} from '@angular/forms/signals';
import { todayIso } from '../../../../shared/utils/date.utils';
import { isTodayOrLater } from '../../../../shared/validators/date.rules';
import { PRODUCT_CONSTRAINTS } from '../../domain/product.constraints';
import { Product } from '../../domain/product.model';
import { Observable } from 'rxjs';

export type ProductFormMode = 'create' | 'edit';
export type ProductFormValue = Omit<Product, 'dateRevision'>;

export type IdVerifier = (id: string) => Observable<boolean>;

export interface ProductSchemaOptions {
  readonly mode: () => ProductFormMode;
  readonly verifyId: IdVerifier;
  readonly today?: () => string;
  readonly initialReleaseDate?: () => string;
}

interface LengthLimits {
  readonly minLength: number;
  readonly maxLength: number;
}

export const ID_VERIFICATION_DEBOUNCE_MS = 300;

export const PRODUCT_FORM_MESSAGES = {
  required: 'Este campo es requerido!',
  invalidId: 'ID no válido!',
  idTaken: 'Este ID ya existe!',
  idVerificationFailed: 'No se pudo verificar el ID. Inténtalo de nuevo.',
  releaseBeforeToday: 'La fecha debe ser igual o mayor a hoy',
  minLength: (length: number) => `Mínimo ${length} caracteres`,
  maxLength: (length: number) => `Máximo ${length} caracteres`,
} as const;

export function createProductSchema({
  mode,
  verifyId,
  today = todayIso,
  initialReleaseDate = () => '',
}: ProductSchemaOptions): Schema<ProductFormValue> {
  return schema<ProductFormValue>((path) => {
    const { id, name, description } = PRODUCT_CONSTRAINTS;
    textRules(path.id, id, PRODUCT_FORM_MESSAGES.invalidId, PRODUCT_FORM_MESSAGES.invalidId);
    textRules(path.name, name);
    textRules(path.description, description);
    required(path.logo, { message: PRODUCT_FORM_MESSAGES.required });
    releaseDateRules(path.dateRelease, today, initialReleaseDate);

    idAvailabilityRule(path.id, verifyId);
    disabled(path.id, { when: () => mode() === 'edit' });
  });
}

function textRules(
  path: SchemaPath<string>,
  limits: LengthLimits,
  tooShort = PRODUCT_FORM_MESSAGES.minLength(limits.minLength),
  tooLong = PRODUCT_FORM_MESSAGES.maxLength(limits.maxLength),
): void {
  required(path, { message: PRODUCT_FORM_MESSAGES.required });
  minLength(path, limits.minLength, { message: tooShort });
  maxLength(path, limits.maxLength, { message: tooLong });
}

function releaseDateRules(
  path: SchemaPath<string>,
  today: () => string,
  initialReleaseDate: () => string,
): void {
  required(path, { message: PRODUCT_FORM_MESSAGES.required });
  validate(path, ({ value }) =>
    isAcceptedReleaseDate(value(), initialReleaseDate(), today())
      ? null
      : { kind: 'releaseBeforeToday', message: PRODUCT_FORM_MESSAGES.releaseBeforeToday },
  );
}

function isAcceptedReleaseDate(value: string, initialValue: string, today: string): boolean {
  return value === '' || value === initialValue || isTodayOrLater(value, today);
}

function idAvailabilityRule(path: SchemaPath<string>, verifyId: IdVerifier): void {
  validateAsync(path, {
    params: ({ value }) => value(),
    debounce: ID_VERIFICATION_DEBOUNCE_MS,
    factory: (id) => rxResource({ params: () => id(), stream: ({ params }) => verifyId(params) }),
    onSuccess: (exists) =>
      exists ? { kind: 'idTaken', message: PRODUCT_FORM_MESSAGES.idTaken } : null,
    onError: () => ({
      kind: 'idVerificationFailed',
      message: PRODUCT_FORM_MESSAGES.idVerificationFailed,
    }),
  });
}
