import { TestBed } from '@angular/core/testing';
import { ConfirmDialogService } from './confirm-dialog.service';

describe('ConfirmDialogService', () => {
  let service: ConfirmDialogService;

  beforeEach(() => {
    service = TestBed.inject(ConfirmDialogService);
  });

  it('should start closed without a request', () => {
    expect(service.isOpen()).toBe(false);
    expect(service.request()).toBeNull();
  });

  it('should expose the request with default labels when opened', () => {
    void service.open({ message: '¿Eliminar?' });

    expect(service.isOpen()).toBe(true);
    expect(service.request()).toEqual({
      title: null,
      message: '¿Eliminar?',
      confirmLabel: 'Confirmar',
      cancelLabel: 'Cancelar',
    });
  });

  it('should keep custom title and labels', () => {
    void service.open({ title: 'Eliminar', message: 'm', confirmLabel: 'Sí', cancelLabel: 'No' });

    expect(service.request()).toEqual({
      title: 'Eliminar',
      message: 'm',
      confirmLabel: 'Sí',
      cancelLabel: 'No',
    });
  });

  it.each([true, false])('should resolve %s and close', async (confirmed) => {
    const result = service.open({ message: 'm' });

    service.resolve(confirmed);

    await expect(result).resolves.toBe(confirmed);
    expect(service.isOpen()).toBe(false);
  });

  it('should cancel the previous request when a new one opens', async () => {
    const first = service.open({ message: 'primero' });
    const second = service.open({ message: 'segundo' });

    await expect(first).resolves.toBe(false);
    expect(service.request()?.message).toBe('segundo');

    service.resolve(true);
    await expect(second).resolves.toBe(true);
  });

  it('should ignore resolve when nothing is open', () => {
    expect(() => service.resolve(true)).not.toThrow();
    expect(service.isOpen()).toBe(false);
  });
});
