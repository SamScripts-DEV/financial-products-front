import { Component, computed, input, linkedSignal, output } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { Button } from '../../../../shared/ui/button/button';
import { FieldControl } from '../../../../shared/ui/labeled-field/field-control';
import { LabeledField } from '../../../../shared/ui/labeled-field/labeled-field';
import { addYears, isIsoDate } from '../../../../shared/utils/date.utils';
import { PRODUCT_CONSTRAINTS } from '../../domain/product.constraints';
import { Product } from '../../domain/product.model';
import {
  createProductSchema,
  IdVerifier,
  ProductFormMode,
  ProductFormValue,
} from './product-form.schema';

export const ID_PENDING_HINT = 'Verificando ID…';

const EMPTY_FORM_VALUE: ProductFormValue = {
  id: '',
  name: '',
  description: '',
  logo: '',
  dateRelease: '',
};

interface FieldFeedback {
  touched(): boolean;
  errors(): readonly { readonly message?: string }[];
}

@Component({
  selector: 'app-product-form',
  imports: [FormRoot, FormField, LabeledField, FieldControl, Button],
  templateUrl: './product-form.html',
  styleUrl: './product-form.scss',
})
export class ProductForm {
  readonly idVerifier = input.required<IdVerifier>();
  readonly initialValue = input<Product | null>(null);
  readonly mode = input<ProductFormMode>('create');
  readonly busy = input(false);
  readonly submitted = output<Product>();

  private readonly model = linkedSignal(() => toFormValue(this.initialValue()));

  protected readonly productForm = form(
    this.model,
    createProductSchema({
      mode: this.mode,
      verifyId: (id) => this.idVerifier()(id),
      initialReleaseDate: () => this.initialValue()?.dateRelease ?? '',
    }),
    {
      submission: {
        action: async () => this.submitted.emit(this.toProduct()),
        onInvalid: (field) => field().errorSummary()[0]?.fieldTree().focusBoundControl(),
        ignoreValidators: 'none',
      },
    },
  );

  protected readonly revisionDate = computed(() =>
    revisionOf(this.productForm.dateRelease().value()),
  );
  protected readonly errors = computed(() => ({
    id: visibleError(this.productForm.id()),
    name: visibleError(this.productForm.name()),
    description: visibleError(this.productForm.description()),
    logo: visibleError(this.productForm.logo()),
    dateRelease: visibleError(this.productForm.dateRelease()),
  }));
  protected readonly hints = computed(() => ({
    id: this.productForm.id().pending() ? ID_PENDING_HINT : '',
    name: lengthHint(this.productForm.name().value(), PRODUCT_CONSTRAINTS.name.maxLength),
    description: lengthHint(
      this.productForm.description().value(),
      PRODUCT_CONSTRAINTS.description.maxLength,
    ),
  }));
  protected readonly isSubmitDimmed = computed(() => this.productForm().invalid());
  protected readonly isSubmitBlocked = computed(() => this.busy() || this.productForm().pending());

  protected reset(): void {
    this.productForm().reset(toFormValue(this.initialValue()));
  }

  private toProduct(): Product {
    return { ...this.model(), dateRevision: this.revisionDate() };
  }
}

function toFormValue(product: Product | null): ProductFormValue {
  if (!product) {
    return EMPTY_FORM_VALUE;
  }

  const { id, name, description, logo, dateRelease } = product;
  return { id, name, description, logo, dateRelease };
}

function revisionOf(dateRelease: string): string {
  return isIsoDate(dateRelease)
    ? addYears(dateRelease, PRODUCT_CONSTRAINTS.revisionYearsAfterRelease)
    : '';
}

function visibleError(field: FieldFeedback): string {
  return field.touched() ? (field.errors()[0]?.message ?? '') : '';
}

function lengthHint(value: string, maxLength: number): string {
  return `${value.length}/${maxLength}`;
}
