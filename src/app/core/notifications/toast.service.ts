import { Service, signal } from '@angular/core';
import { Toast, ToastType } from './toast.model';

const MAX_VISIBLE_TOASTS = 3;
const AUTO_DISMISS_TIMEOUT = 5000;

const AUTO_DISMISS_BY_TYPE: Readonly<Record<ToastType, boolean>> = {
  success: true,
  info: true,
  error: false,
};

interface DismissTimer {
  readonly timeoutId: ReturnType<typeof setTimeout> | null;
  readonly remainingTime: number;
  readonly startedAt: number;
}

@Service()
export class ToastService {
  private readonly toastList = signal<Toast[]>([]);
  private readonly timers = new Map<number, DismissTimer>();
  private nextId = 0;

  readonly toasts = this.toastList.asReadonly();

  success(message: string): void {
    this.show('success', message);
  }

  error(message: string): void {
    this.show('error', message);
  }

  info(message: string): void {
    this.show('info', message);
  }

  private show(type: ToastType, message: string): void {
    const toast: Toast = { id: ++this.nextId, type, message };
    this.toastList.update((toasts) => [...toasts, toast]);
    this.dismissOverflow();

    if (AUTO_DISMISS_BY_TYPE[type]) {
      this.startTimer(toast.id, AUTO_DISMISS_TIMEOUT);
    }
  }

  dismiss(id: number): void {
    this.clearTimer(id);
    this.toastList.update((toasts) => toasts.filter((toast) => toast.id !== id));
  }

  pause(id: number): void {
    const timer = this.timers.get(id);
    if (!timer?.timeoutId) {
      return;
    }
    clearTimeout(timer.timeoutId);
    const elapsedMs = Date.now() - timer.startedAt;
    this.timers.set(id, {
      ...timer,
      timeoutId: null,
      remainingTime: timer.remainingTime - elapsedMs,
    });
  }

  resume(id: number): void {
    const timer = this.timers.get(id);
    if (!timer || timer.timeoutId) {
      return;
    }
    this.startTimer(id, timer.remainingTime);
  }

  private startTimer(id: number, delayMs: number): void {
    const timeoutId = setTimeout(() => this.dismiss(id), delayMs);
    this.timers.set(id, { timeoutId, remainingTime: delayMs, startedAt: Date.now() });
  }

  private clearTimer(id: number): void {
    const timer = this.timers.get(id);

    if (timer?.timeoutId) {
      clearTimeout(timer.timeoutId);
    }

    this.timers.delete(id);
  }

  private dismissOverflow(): void {
    this.toastList()
      .slice(0, -MAX_VISIBLE_TOASTS)
      .forEach((toast) => this.dismiss(toast.id));
  }
}
