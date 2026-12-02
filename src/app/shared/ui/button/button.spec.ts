import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Button, ButtonVariant } from './button';

@Component({
  imports: [Button],
  template: `
    <button
      app-button
      type="button"
      [variant]="variant()"
      [loading]="loading()"
      [disabled]="loading()"
    >
      Enviar
    </button>
    <a app-button href="/products/new">Agregar</a>
  `,
})
class ButtonHost {
  readonly variant = signal<ButtonVariant>('primary');
  readonly loading = signal(false);
}

describe('Button', () => {
  let fixture: ComponentFixture<ButtonHost>;
  let button: HTMLButtonElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(ButtonHost);
    await fixture.whenStable();
    button = (fixture.nativeElement as HTMLElement).querySelector('button') as HTMLButtonElement;
  });

  it('should render a primary native button with its label', () => {
    expect(button.classList).toContain('button');
    expect(button.classList).not.toContain('button--secondary');
    expect(button.textContent?.trim()).toBe('Enviar');
    expect(button.hasAttribute('aria-busy')).toBe(false);
  });

  it('should apply the secondary variant', async () => {
    fixture.componentInstance.variant.set('secondary');
    await fixture.whenStable();

    expect(button.classList).toContain('button--secondary');
  });

  it('should show the spinner and mark busy while loading', async () => {
    fixture.componentInstance.loading.set(true);
    await fixture.whenStable();

    expect(button.querySelector('.button__spinner')).not.toBeNull();
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.classList).toContain('button--loading');
    expect(button.disabled).toBe(true);
  });

  it('should style an anchor as a button', () => {
    const anchor = (fixture.nativeElement as HTMLElement).querySelector('a');

    expect(anchor?.classList).toContain('button');
    expect(anchor?.getAttribute('href')).toBe('/products/new');
  });
});
