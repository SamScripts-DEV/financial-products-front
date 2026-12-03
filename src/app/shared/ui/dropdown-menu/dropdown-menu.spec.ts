import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DropdownMenu } from './dropdown-menu';
import { MenuItem } from './menu-item';

describe('DropdownMenu', () => {
  const ITEMS: readonly MenuItem[] = [
    { id: 'edit', label: 'Editar' },
    { id: 'archive', label: 'Archivar' },
    { id: 'delete', label: 'Eliminar', tone: 'danger' },
  ];

  let fixture: ComponentFixture<DropdownMenu>;
  let host: HTMLElement;
  let trigger: HTMLButtonElement;
  let selectedIds: string[];

  beforeEach(async () => {
    fixture = TestBed.createComponent(DropdownMenu);
    fixture.componentRef.setInput('items', ITEMS);
    fixture.componentRef.setInput('label', 'Acciones de Cuenta Ahorro');
    selectedIds = [];
    fixture.componentInstance.selected.subscribe((id) => selectedIds.push(id));
    await fixture.whenStable();
    host = fixture.nativeElement as HTMLElement;
    trigger = host.querySelector<HTMLButtonElement>('button[aria-haspopup="menu"]')!;
  });

  function menu(): HTMLElement | null {
    return host.querySelector<HTMLElement>('[role="menu"]');
  }

  function menuItems(): HTMLButtonElement[] {
    return Array.from(host.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'));
  }

  async function press(
    key: string,
    target: Element | null = document.activeElement,
  ): Promise<void> {
    target?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    await fixture.whenStable();
  }

  async function openMenu(): Promise<void> {
    trigger.click();
    await fixture.whenStable();
  }

  function mockLayout(triggerRect: Partial<DOMRect>, viewportHeight: number): void {
    jest.spyOn(trigger, 'getBoundingClientRect').mockReturnValue(triggerRect as DOMRect);
    jest.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(1000);
    jest.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(viewportHeight);
  }

  afterEach(() => jest.restoreAllMocks());

  it('should render a closed menu button', () => {
    expect(trigger.getAttribute('aria-label')).toBe('Acciones de Cuenta Ahorro');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.hasAttribute('aria-controls')).toBe(false);
    expect(menu()).toBeNull();
  });

  it('should open on click and focus the first item', async () => {
    await openMenu();

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(trigger.getAttribute('aria-controls')).toBe(menu()?.id);
    expect(menu()?.getAttribute('aria-labelledby')).toBe(trigger.id);
    expect(menuItems().map((item) => item.textContent?.trim())).toEqual([
      'Editar',
      'Archivar',
      'Eliminar',
    ]);
    expect(document.activeElement).toBe(menuItems()[0]);
  });

  it('should mark danger items', async () => {
    await openMenu();

    expect(menuItems()[2].classList).toContain('dropdown-menu__item--danger');
    expect(menuItems()[0].classList).not.toContain('dropdown-menu__item--danger');
  });

  it('should open from the keyboard on the first or last item', async () => {
    await press('ArrowUp', trigger);

    expect(document.activeElement).toBe(menuItems()[2]);

    await press('Escape');
    await press('ArrowDown', trigger);

    expect(document.activeElement).toBe(menuItems()[0]);
  });

  it('should move focus with arrows, home and end', async () => {
    await openMenu();

    await press('ArrowUp');
    expect(document.activeElement).toBe(menuItems()[2]);

    await press('ArrowDown');
    expect(document.activeElement).toBe(menuItems()[0]);

    await press('End');
    expect(document.activeElement).toBe(menuItems()[2]);

    await press('Home');
    expect(document.activeElement).toBe(menuItems()[0]);
  });

  it('should close with escape and return focus to the trigger', async () => {
    await openMenu();

    await press('Escape');

    expect(menu()).toBeNull();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
  });

  it('should emit the selected item and close', async () => {
    await openMenu();

    menuItems()[2].click();
    await fixture.whenStable();

    expect(selectedIds).toEqual(['delete']);
    expect(menu()).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('should toggle closed when the trigger is clicked again', async () => {
    await openMenu();

    await openMenu();

    expect(menu()).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('should close without stealing focus when focus leaves the menu', async () => {
    const outside = document.createElement('button');
    document.body.append(outside);
    await openMenu();

    outside.focus();
    await fixture.whenStable();

    expect(menu()).toBeNull();
    expect(document.activeElement).toBe(outside);
    outside.remove();
  });

  it('should close on tab', async () => {
    await openMenu();

    await press('Tab');

    expect(menu()).toBeNull();
  });

  it('should close when the window scrolls', async () => {
    await openMenu();

    window.dispatchEvent(new Event('scroll'));
    await fixture.whenStable();

    expect(menu()).toBeNull();
  });

  it('should open below the trigger when there is room', async () => {
    mockLayout({ top: 100, bottom: 144, right: 900 }, 768);

    await openMenu();

    expect(menu()?.style.top).toBe('148px');
    expect(menu()?.style.bottom).toBe('');
    expect(menu()?.style.right).toBe('100px');
  });

  it('should open above the trigger near the bottom of the viewport', async () => {
    mockLayout({ top: 700, bottom: 744, right: 900 }, 768);

    await openMenu();

    expect(menu()?.style.top).toBe('');
    expect(menu()?.style.bottom).toBe('72px');
  });
});
