import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FormCard } from './form-card';

@Component({
  imports: [FormCard],
  template: `
    <app-form-card heading="Formulario de Registro" backUrl="/products">
      <p>Contenido del formulario</p>
    </app-form-card>
  `,
})
class FormCardHost {}

describe('FormCard', () => {
  let host: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(FormCardHost);
    await fixture.whenStable();
    host = fixture.nativeElement as HTMLElement;
  });

  it('should label the card section with its heading', () => {
    const section = host.querySelector('section')!;
    const heading = host.querySelector('h1')!;

    expect(heading.textContent?.trim()).toBe('Formulario de Registro');
    expect(section.getAttribute('aria-labelledby')).toBe(heading.id);
  });

  it('should link back to the given url', () => {
    const link = host.querySelector('a.back-link')!;

    expect(link.getAttribute('href')).toBe('/products');
    expect(link.textContent?.trim()).toBe('Volver al listado');
  });

  it('should project the form content into the card body', () => {
    expect(host.querySelector('.form-card__body p')?.textContent).toBe('Contenido del formulario');
  });
});
