import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ConfirmDialogService } from '../dialog/confirm-dialog.service';
import { Shell } from './shell';

describe('Shell', () => {
  let fixture: ComponentFixture<Shell>;
  let host: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(Shell);
    await fixture.whenStable();
    host = fixture.nativeElement as HTMLElement;
  });

  async function renderDeferredBlock(): Promise<void> {
    await fixture.whenStable();
    await fixture.whenStable();
  }

  it('should render the header with the logo', () => {
    expect(host.querySelector('header img[alt="Banco Pichincha"]')).not.toBeNull();
  });

  it('should render the router outlet inside the main landmark', () => {
    expect(host.querySelector('main router-outlet')).not.toBeNull();
  });

  it('should render the notifications region', () => {
    expect(host.querySelector('[aria-label="Notificaciones"]')).not.toBeNull();
  });

  it('should load the confirm dialog only when a confirmation is requested', async () => {
    expect(host.querySelector('app-confirm-dialog')).toBeNull();

    void TestBed.inject(ConfirmDialogService).open({ message: '¿Eliminar?' });
    await renderDeferredBlock();

    expect(host.querySelector<HTMLDialogElement>('app-confirm-dialog dialog')?.open).toBe(true);
  });
});
