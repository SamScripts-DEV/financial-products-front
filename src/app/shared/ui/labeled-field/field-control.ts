import { Directive, inject } from '@angular/core';
import { LabeledField } from './labeled-field';

@Directive({
  selector: '[appFieldControl]',
  host: {
    class: 'labeled-field__control',
    '[id]': 'field.controlId()',
    '[class.labeled-field__control--invalid]': 'field.hasError()',
    '[attr.aria-invalid]': 'field.hasError() || null',
    '[attr.aria-describedby]': 'field.describedBy()',
  },
})
export class FieldControl {
  protected readonly field = inject(LabeledField);
}
