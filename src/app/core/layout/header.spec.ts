import { TestBed } from '@angular/core/testing';
import { Header } from './header';

describe('Header', () => {
  it('should render the Banco Pichincha logo inside the banner', async () => {
    const fixture = TestBed.createComponent(Header);

    await fixture.whenStable();
    const logo = (fixture.nativeElement as HTMLElement).querySelector('header img');

    expect(logo?.getAttribute('alt')).toBe('Banco Pichincha');
    expect(logo?.getAttribute('src')).toContain('images/bp-logo.png');
  });
});
