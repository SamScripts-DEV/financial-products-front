export type MenuItemTone = 'default' | 'danger';

export interface MenuItem {
  readonly id: string;
  readonly label: string;
  readonly tone?: MenuItemTone;
}
