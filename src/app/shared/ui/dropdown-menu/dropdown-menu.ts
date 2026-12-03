import {
  Component,
  DOCUMENT,
  ElementRef,
  afterRenderEffect,
  inject,
  input,
  output,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { MenuItem } from './menu-item';

interface MenuPosition {
  readonly top: number | null;
  readonly bottom: number | null;
  readonly right: number;
}

type Viewport = Pick<Element, 'clientWidth' | 'clientHeight'>;

const MENU_OFFSET = 4;
const MENU_ITEM_HEIGHT = 44;
const MENU_FRAME_HEIGHT = 10;

const MENU_NAVIGATION = new Map<string, (index: number, count: number) => number>([
  ['ArrowDown', (index, count) => (index + 1) % count],
  ['ArrowUp', (index, count) => (index - 1 + count) % count],
  ['Home', () => 0],
  ['End', (_, count) => count - 1],
]);

let nextMenuId = 0;

function placeMenu(trigger: DOMRect, viewport: Viewport, menuHeight: number): MenuPosition {
  const right = viewport.clientWidth - trigger.right;
  const fitsBelow = trigger.bottom + MENU_OFFSET + menuHeight <= viewport.clientHeight;
  return fitsBelow
    ? { top: trigger.bottom + MENU_OFFSET, bottom: null, right }
    : { top: null, bottom: viewport.clientHeight - trigger.top + MENU_OFFSET, right };
}

@Component({
  selector: 'app-dropdown-menu',
  templateUrl: './dropdown-menu.html',
  styleUrl: './dropdown-menu.scss',
  host: {
    '(focusout)': 'closeOnFocusLeave($event)',
    '(window:resize)': 'close()',
    '(window:scroll)': 'close()',
  },
})
export class DropdownMenu {
  readonly items = input.required<readonly MenuItem[]>();
  readonly label = input.required<string>();
  readonly selected = output<string>();

  private readonly document = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly menuItems = viewChildren<ElementRef<HTMLButtonElement>>('menuItem');
  private readonly activeIndex = signal(0);

  protected readonly triggerId = `dropdown-menu-trigger-${nextMenuId}`;
  protected readonly menuId = `dropdown-menu-${nextMenuId++}`;
  protected readonly open = signal(false);
  protected readonly position = signal<MenuPosition>({ top: null, bottom: null, right: 0 });

  constructor() {
    afterRenderEffect({
      write: () => {
        if (this.open()) {
          this.menuItems()[this.activeIndex()]?.nativeElement.focus();
        }
      },
    });
  }

  protected toggle(): void {
    if (this.open()) {
      this.close();
    } else {
      this.openAt(0);
    }
  }

  protected openWithKey(event: Event, index: number): void {
    event.preventDefault();
    this.openAt(index);
  }

  protected handleMenuKey(event: KeyboardEvent): void {
    if (event.key === 'Escape' || event.key === 'Tab') {
      this.close(event.key === 'Escape');
      return;
    }
    const move = MENU_NAVIGATION.get(event.key);
    if (move) {
      event.preventDefault();
      this.activeIndex.update((index) => move(index, this.items().length));
    }
  }

  protected select(item: MenuItem): void {
    this.close();
    this.selected.emit(item.id);
  }

  protected close(restoreFocus = true): void {
    if (!this.open()) {
      return;
    }
    this.open.set(false);
    if (restoreFocus) {
      this.trigger().nativeElement.focus();
    }
  }

  protected closeOnFocusLeave(event: FocusEvent): void {
    const target = event.relatedTarget;
    if (!(target instanceof Node && this.host.nativeElement.contains(target))) {
      this.close(false);
    }
  }

  private openAt(index: number): void {
    const menuHeight = this.items().length * MENU_ITEM_HEIGHT + MENU_FRAME_HEIGHT;
    const triggerRect = this.trigger().nativeElement.getBoundingClientRect();
    this.position.set(placeMenu(triggerRect, this.document.documentElement, menuHeight));
    this.activeIndex.set(index);
    this.open.set(true);
  }
}
