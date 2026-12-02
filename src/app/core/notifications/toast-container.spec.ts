import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToastContainer } from './toast-container';
import { ToastService } from './toast.service';

describe('ToastContainer', () => {
  let fixture: ComponentFixture<ToastContainer>;
  let toastService: ToastService;
  let host: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ToastContainer] }).compileComponents();
    toastService = TestBed.inject(ToastService);
    fixture = TestBed.createComponent(ToastContainer);
    host = fixture.nativeElement as HTMLElement;
  });

  afterEach(() => toastService.toasts().forEach((toast) => toastService.dismiss(toast.id)));

  it('should render success and info toasts as polite status messages', async () => {
    toastService.success('Producto guardado');
    toastService.info('Cargando datos');

    await fixture.whenStable();
    const statuses = host.querySelectorAll('[role="status"]');

    expect(statuses).toHaveLength(2);
    expect(statuses[0].getAttribute('aria-live')).toBe('polite');
    expect(statuses[0].textContent).toContain('Producto guardado');
  });

  it('should render error toasts as assertive alerts', async () => {
    toastService.error('Fallo al guardar');

    await fixture.whenStable();
    const alert = host.querySelector('[role="alert"]');

    expect(alert?.getAttribute('aria-live')).toBe('assertive');
    expect(alert?.textContent).toContain('Fallo al guardar');
  });

  it('should dismiss the toast when the close button is clicked', async () => {
    toastService.error('Fallo al guardar');
    await fixture.whenStable();

    host.querySelector<HTMLButtonElement>('[aria-label="Cerrar notificación"]')?.click();
    await fixture.whenStable();

    expect(host.querySelector('[role="alert"]')).toBeNull();
  });

  it.each([
    ['mouseenter', 'pause'],
    ['mouseleave', 'resume'],
    ['focusin', 'pause'],
    ['focusout', 'resume'],
  ] as const)('should call %s → %s on the service', async (eventName, method) => {
    const spy = jest.spyOn(toastService, method);
    toastService.success('Producto guardado');
    await fixture.whenStable();
    const [toast] = toastService.toasts();

    host.querySelector('[role="status"]')?.dispatchEvent(new Event(eventName));

    expect(spy).toHaveBeenCalledWith(toast.id);
  });
});
