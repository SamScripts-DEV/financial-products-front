import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BackLink } from './back-link';

@Component({
  imports: [BackLink],
  template: `<a app-back-link href="/products">Volver al listado</a>`,
})
class BackLinkHost {}

describe('BackLink', () => {
  it('should render a native link with a decorative arrow', async () => {
    const fixture = TestBed.createComponent(BackLinkHost);
    await fixture.whenStable();

    const link = (fixture.nativeElement as HTMLElement).querySelector('a') as HTMLAnchorElement;

    expect(link.classList).toContain('back-link');
    expect(link.getAttribute('href')).toBe('/products');
    expect(link.textContent?.trim()).toBe('Volver al listado');
    expect(link.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });
});
