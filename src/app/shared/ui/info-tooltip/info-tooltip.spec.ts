import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InfoTooltip } from './info-tooltip';

describe('InfoTooltip', () => {
  const OPEN_CLASS = 'info-tooltip__bubble--open';

  let fixture: ComponentFixture<InfoTooltip>;
  let trigger: HTMLButtonElement;
  let tooltip: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(InfoTooltip);
    fixture.componentRef.setInput('text', 'Detalle del producto');
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    trigger = host.querySelector<HTMLButtonElement>('button[aria-label="Más información"]')!;
    tooltip = host.querySelector<HTMLElement>('[role="tooltip"]')!;
  });

  async function dispatch(target: Element, event: Event): Promise<void> {
    target.dispatchEvent(event);
    await fixture.whenStable();
  }

  it('should describe the trigger with the tooltip text', () => {
    expect(trigger.getAttribute('aria-describedby')).toBe(tooltip.id);
    expect(tooltip.textContent?.trim()).toBe('Detalle del producto');
    expect(tooltip.classList).not.toContain(OPEN_CLASS);
  });

  it('should open on focus and close with escape', async () => {
    await dispatch(trigger, new FocusEvent('focus'));

    expect(tooltip.classList).toContain(OPEN_CLASS);

    await dispatch(trigger, new KeyboardEvent('keydown', { key: 'Escape' }));

    expect(tooltip.classList).not.toContain(OPEN_CLASS);
  });

  it('should open on hover and close on leave', async () => {
    const wrapper = trigger.parentElement!;

    await dispatch(wrapper, new MouseEvent('mouseenter'));

    expect(tooltip.classList).toContain(OPEN_CLASS);

    await dispatch(wrapper, new MouseEvent('mouseleave'));

    expect(tooltip.classList).not.toContain(OPEN_CLASS);
  });
});
