import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EmptyState } from './empty-state';

@Component({
  imports: [EmptyState],
  template: `
    <app-empty-state heading="Sin resultados" description="Prueba con otra búsqueda">
      <button type="button">Limpiar búsqueda</button>
    </app-empty-state>
  `,
})
class EmptyStateHost {}

describe('EmptyState', () => {
  let fixture: ComponentFixture<EmptyState>;
  let host: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(EmptyState);
    host = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('heading', 'Sin resultados');
    await fixture.whenStable();
  });

  it('should render the heading without alerting', () => {
    expect(host.querySelector('h2')?.textContent).toContain('Sin resultados');
    expect(host.querySelector('[role="alert"]')).toBeNull();
    expect(host.querySelector('p')).toBeNull();
  });

  it('should announce the error variant with its description', async () => {
    fixture.componentRef.setInput('variant', 'error');
    fixture.componentRef.setInput('description', 'No se pudo conectar con el servidor.');
    await fixture.whenStable();

    const alert = host.querySelector('[role="alert"]');

    expect(alert?.textContent).toContain('No se pudo conectar con el servidor.');
  });

  it('should project the action', async () => {
    const hostFixture = TestBed.createComponent(EmptyStateHost);
    await hostFixture.whenStable();

    const element = hostFixture.nativeElement as HTMLElement;

    expect(element.querySelector('button')?.textContent).toBe('Limpiar búsqueda');
    expect(element.textContent).toContain('Prueba con otra búsqueda');
  });
});
