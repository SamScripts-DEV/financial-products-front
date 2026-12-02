import { TestBed } from '@angular/core/testing';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    jest.useFakeTimers();
    service = TestBed.inject(ToastService);
  });

  afterEach(() => jest.useRealTimers());

  it('should add a toast with its type and message', () => {
    service.error('Fallo');

    expect(service.toasts()).toEqual([{ id: expect.any(Number), type: 'error', message: 'Fallo' }]);
  });

  it('should keep only the three most recent toasts', () => {
    ['1', '2', '3', '4'].forEach((message) => service.error(message));

    const messages = service.toasts().map((toast) => toast.message);

    expect(messages).toEqual(['2', '3', '4']);
  });

  it.each(['success', 'info'] as const)(
    'should auto dismiss %s toasts after five seconds',
    (type) => {
      service[type]('Hecho');

      jest.advanceTimersByTime(4999);
      expect(service.toasts()).toHaveLength(1);

      jest.advanceTimersByTime(1);
      expect(service.toasts()).toHaveLength(0);
    },
  );

  it('should keep error toasts until they are dismissed', () => {
    service.error('Fallo');

    jest.advanceTimersByTime(60000);

    expect(service.toasts()).toHaveLength(1);
  });

  it('should dismiss a toast by id', () => {
    service.success('Hecho');
    const [toast] = service.toasts();

    service.dismiss(toast.id);

    expect(service.toasts()).toHaveLength(0);
  });

  it('should pause and resume the auto dismiss with the remaining time', () => {
    service.success('Hecho');
    const [toast] = service.toasts();
    jest.advanceTimersByTime(3000);

    service.pause(toast.id);
    jest.advanceTimersByTime(60000);
    expect(service.toasts()).toHaveLength(1);

    service.resume(toast.id);
    jest.advanceTimersByTime(1999);
    expect(service.toasts()).toHaveLength(1);
    jest.advanceTimersByTime(1);
    expect(service.toasts()).toHaveLength(0);
  });

  it('should ignore pause and resume on toasts without auto dismiss', () => {
    service.error('Fallo');
    const [toast] = service.toasts();

    service.pause(toast.id);
    service.resume(toast.id);
    jest.advanceTimersByTime(60000);

    expect(service.toasts()).toHaveLength(1);
  });
});
