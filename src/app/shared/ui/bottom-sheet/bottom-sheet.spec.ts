import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BottomSheet } from './bottom-sheet';

@Component({
  imports: [BottomSheet],
  template: `
    <app-bottom-sheet heading="Cuenta Ahorro" [(open)]="open">
      <button type="button">Editar</button>
    </app-bottom-sheet>
  `,
})
class TestHost {
  readonly open = signal(false);
}

describe('BottomSheet', () => {
  let fixture: ComponentFixture<TestHost>;
  let dialog: HTMLDialogElement;

  beforeAll(() => {
    HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement): void {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function (this: HTMLDialogElement): void {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    };
  });

  beforeEach(async () => {
    fixture = TestBed.createComponent(TestHost);
    await fixture.whenStable();
    dialog = (fixture.nativeElement as HTMLElement).querySelector('dialog')!;
  });

  async function setOpen(open: boolean): Promise<void> {
    fixture.componentInstance.open.set(open);
    await fixture.whenStable();
  }

  function button(name: string): HTMLButtonElement {
    const buttons = Array.from(dialog.querySelectorAll<HTMLButtonElement>('button'));
    return buttons.find((candidate) => candidate.textContent?.trim() === name)!;
  }

  it('should label the dialog with its heading and start closed', () => {
    const heading = dialog.querySelector('h2')!;

    expect(dialog.getAttribute('aria-labelledby')).toBe(heading.id);
    expect(heading.textContent?.trim()).toBe('Cuenta Ahorro');
    expect(dialog.open).toBe(false);
  });

  it('should open as a modal with the projected content', async () => {
    await setOpen(true);

    expect(dialog.open).toBe(true);
    expect(button('Editar')).toBeTruthy();
  });

  it('should sync the open state when the dialog closes natively', async () => {
    await setOpen(true);

    dialog.close();
    await fixture.whenStable();

    expect(fixture.componentInstance.open()).toBe(false);
  });

  it('should close with the cancel button', async () => {
    await setOpen(true);

    button('Cancelar').click();
    await fixture.whenStable();

    expect(dialog.open).toBe(false);
    expect(fixture.componentInstance.open()).toBe(false);
  });

  it('should close when the backdrop is clicked but not when the panel is', async () => {
    await setOpen(true);

    dialog.querySelector('h2')!.click();
    await fixture.whenStable();

    expect(dialog.open).toBe(true);

    dialog.click();
    await fixture.whenStable();

    expect(dialog.open).toBe(false);
    expect(fixture.componentInstance.open()).toBe(false);
  });

  it('should close when the open input turns false', async () => {
    await setOpen(true);

    await setOpen(false);

    expect(dialog.open).toBe(false);
  });
});
