import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FieldControl } from './field-control';
import { LabeledField } from './labeled-field';

@Component({
  imports: [LabeledField, FieldControl],
  template: `
    <app-labeled-field label="Nombre" controlId="product-name" [error]="error()" [hint]="hint()">
      <input appFieldControl type="text" />
    </app-labeled-field>
  `,
})
class LabeledFieldHost {
  readonly error = signal('');
  readonly hint = signal('');
}

describe('LabeledField', () => {
  let fixture: ComponentFixture<LabeledFieldHost>;
  let element: HTMLElement;
  let input: HTMLInputElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(LabeledFieldHost);
    await fixture.whenStable();
    element = fixture.nativeElement as HTMLElement;
    input = element.querySelector('input') as HTMLInputElement;
  });

  it('should link the label to the projected control', () => {
    const label = element.querySelector('label');

    expect(label?.textContent).toBe('Nombre');
    expect(label?.htmlFor).toBe('product-name');
    expect(input.id).toBe('product-name');
    expect(input.classList).toContain('labeled-field__control');
  });

  it('should leave the control untouched without messages', () => {
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(input.hasAttribute('aria-describedby')).toBe(false);
    expect(element.querySelector('p')).toBeNull();
  });

  it('should show the error and mark the control invalid', async () => {
    fixture.componentInstance.error.set('Mínimo 5 caracteres');
    await fixture.whenStable();

    expect(element.querySelector('#product-name-error')?.textContent).toBe('Mínimo 5 caracteres');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe('product-name-error');
    expect(input.classList).toContain('labeled-field__control--invalid');
  });

  it('should describe the control with the hint', async () => {
    fixture.componentInstance.hint.set('3/100');
    await fixture.whenStable();

    expect(element.querySelector('#product-name-hint')?.textContent).toBe('3/100');
    expect(input.getAttribute('aria-describedby')).toBe('product-name-hint');
    expect(input.hasAttribute('aria-invalid')).toBe(false);
  });

  it('should describe the control with the error and the hint', async () => {
    fixture.componentInstance.error.set('Máximo 100 caracteres');
    fixture.componentInstance.hint.set('101/100');
    await fixture.whenStable();

    expect(input.getAttribute('aria-describedby')).toBe('product-name-error product-name-hint');
  });
});
