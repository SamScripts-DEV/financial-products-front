import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Avatar } from './avatar';

describe('Avatar', () => {
  const LOGO_URL = 'https://example.com/logo.png';

  let fixture: ComponentFixture<Avatar>;
  let host: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Avatar] }).compileComponents();
    fixture = TestBed.createComponent(Avatar);
    host = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('name', 'Tarjeta Crédito');
    fixture.componentRef.setInput('src', LOGO_URL);
    await fixture.whenStable();
  });

  function failImage(): Promise<void> {
    host.querySelector('img')?.dispatchEvent(new Event('error'));
    return fixture.whenStable();
  }

  it('should render the logo with an accessible label', () => {
    expect(host.querySelector('img')?.getAttribute('src')).toBe(LOGO_URL);
    expect(host.querySelector('[role="img"]')?.getAttribute('aria-label')).toBe(
      'Logo de Tarjeta Crédito',
    );
  });

  it('should fall back to the initials when the logo fails', async () => {
    await failImage();

    expect(host.querySelector('img')).toBeNull();
    expect(host.textContent?.trim()).toBe('TC');
  });

  it('should try the image again when the source changes', async () => {
    await failImage();

    fixture.componentRef.setInput('src', 'https://example.com/new-logo.png');
    await fixture.whenStable();

    expect(host.querySelector('img')?.getAttribute('src')).toBe('https://example.com/new-logo.png');
  });

  it('should show the initials when there is no logo', async () => {
    fixture.componentRef.setInput('src', '');
    await fixture.whenStable();

    expect(host.querySelector('img')).toBeNull();
    expect(host.textContent?.trim()).toBe('TC');
  });
});
