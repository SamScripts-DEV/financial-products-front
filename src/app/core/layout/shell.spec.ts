import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Shell } from './shell';

describe('Shell', () => {
  let host: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Shell);
    await fixture.whenStable();
    host = fixture.nativeElement as HTMLElement;
  });

  it('should render the header with the logo', () => {
    expect(host.querySelector('header img[alt="Banco Pichincha"]')).not.toBeNull();
  });

  it('should render the router outlet inside the main landmark', () => {
    expect(host.querySelector('main router-outlet')).not.toBeNull();
  });

  it('should render the notifications region', () => {
    expect(host.querySelector('[aria-label="Notificaciones"]')).not.toBeNull();
  });
});
