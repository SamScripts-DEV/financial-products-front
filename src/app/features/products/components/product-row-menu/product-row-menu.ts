import { Component, computed, input, output, signal } from '@angular/core';
import { BottomSheet } from '../../../../shared/ui/bottom-sheet/bottom-sheet';
import { DropdownMenu } from '../../../../shared/ui/dropdown-menu/dropdown-menu';
import { MenuItem } from '../../../../shared/ui/dropdown-menu/menu-item';
import { Product } from '../../domain/product.model';

export type RowMenuPresentation = 'dropdown' | 'sheet';

const EDIT_ACTION_ID = 'edit';
const REMOVE_ACTION_ID = 'remove';

const ROW_ACTIONS: readonly MenuItem[] = [
  { id: EDIT_ACTION_ID, label: 'Editar' },
  { id: REMOVE_ACTION_ID, label: 'Eliminar', tone: 'danger' },
];

@Component({
  selector: 'app-product-row-menu',
  imports: [BottomSheet, DropdownMenu],
  templateUrl: './product-row-menu.html',
  styleUrl: './product-row-menu.scss',
})
export class ProductRowMenu {
  readonly product = input.required<Product>();
  readonly presentation = input<RowMenuPresentation>('dropdown');
  readonly edit = output<Product>();
  readonly remove = output<Product>();

  protected readonly actions = ROW_ACTIONS;
  protected readonly label = computed(() => `Acciones de ${this.product().name}`);
  protected readonly sheetOpen = signal(false);

  protected choose(actionId: string): void {
    this.sheetOpen.set(false);
    if (actionId === EDIT_ACTION_ID) {
      this.edit.emit(this.product());
    } else if (actionId === REMOVE_ACTION_ID) {
      this.remove.emit(this.product());
    }
  }
}
