import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmDialog } from './confirm-dialog';
import { ConfirmDialogService } from './confirm-dialog.service';

const MESSAGE = '¿Estás seguro de eliminar el producto Cuenta Ahorro?';

describe('ConfirmDialog', () => {
  let fixture: ComponentFixture<ConfirmDialog>;
  let service: ConfirmDialogService;
  let dialog: HTMLDialogElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(ConfirmDialog);
    service = TestBed.inject(ConfirmDialogService);
    await fixture.whenStable();
    dialog = (fixture.nativeElement as HTMLElement).querySelector('dialog')!;
  });

  function button(name: string): HTMLButtonElement {
    const buttons = Array.from(dialog.querySelectorAll<HTMLButtonElement>('button'));
    return buttons.find((candidate) => candidate.textContent?.trim() === name)!;
  }

  it('should start closed and empty', () => {
    expect(dialog.open).toBe(false);
    expect(dialog.querySelector('button')).toBeNull();
  });

  it('should open as a modal labelled by its message', async () => {
    void service.open({ message: MESSAGE });
    await fixture.whenStable();

    const labelledBy = dialog.getAttribute('aria-labelledby')!;

    expect(dialog.open).toBe(true);
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.querySelector(`#${labelledBy}`)?.textContent?.trim()).toBe(MESSAGE);
    expect(dialog.hasAttribute('aria-describedby')).toBe(false);
  });

  it('should be labelled by the title and described by the message when titled', async () => {
    void service.open({ title: 'Eliminar producto', message: MESSAGE });
    await fixture.whenStable();

    const labelledBy = dialog.getAttribute('aria-labelledby')!;
    const describedBy = dialog.getAttribute('aria-describedby')!;

    expect(dialog.querySelector(`#${labelledBy}`)?.textContent?.trim()).toBe('Eliminar producto');
    expect(dialog.querySelector(`#${describedBy}`)?.textContent?.trim()).toBe(MESSAGE);
  });

  it.each([
    ['Confirmar', true],
    ['Cancelar', false],
  ])('should resolve when %s is clicked and close', async (name, expected) => {
    const result = service.open({ message: MESSAGE });
    await fixture.whenStable();

    button(name).click();
    await fixture.whenStable();

    await expect(result).resolves.toBe(expected);
    expect(dialog.open).toBe(false);
  });

  it('should cancel when the dialog closes natively with Escape', async () => {
    const result = service.open({ message: MESSAGE });
    await fixture.whenStable();

    dialog.close();

    await expect(result).resolves.toBe(false);
  });

  it('should cancel on backdrop click but not on content click', async () => {
    const result = service.open({ message: MESSAGE });
    await fixture.whenStable();

    dialog.querySelector('p')!.click();
    expect(service.isOpen()).toBe(true);

    dialog.click();

    await expect(result).resolves.toBe(false);
  });

  it('should focus Cancelar on open and return focus to the trigger on close', async () => {
    const trigger = document.body.appendChild(document.createElement('button'));
    trigger.focus();

    void service.open({ message: MESSAGE });
    await fixture.whenStable();

    expect(document.activeElement).toBe(button('Cancelar'));

    service.resolve(false);
    await fixture.whenStable();

    expect(document.activeElement).toBe(trigger);
    trigger.remove();
  });

  it('should not restore focus to a trigger removed while open', async () => {
    const trigger = document.body.appendChild(document.createElement('button'));
    trigger.focus();
    void service.open({ message: MESSAGE });
    await fixture.whenStable();

    trigger.remove();
    service.resolve(true);
    await fixture.whenStable();

    expect(document.activeElement).not.toBe(trigger);
  });
});
