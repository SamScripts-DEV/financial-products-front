import { Component, computed, input, output } from '@angular/core';
import { DisplayDatePipe } from '../../../../shared/pipes/display-date.pipe';
import { Avatar } from '../../../../shared/ui/avatar/avatar';
import { InfoTooltip } from '../../../../shared/ui/info-tooltip/info-tooltip';
import { Skeleton } from '../../../../shared/ui/skeleton/skeleton';
import { Product } from '../../domain/product.model';
import { DEFAULT_PAGE_SIZE } from '../../state/page-size';
import { ProductRowMenu } from '../product-row-menu/product-row-menu';

@Component({
  selector: 'app-product-table',
  imports: [Avatar, DisplayDatePipe, InfoTooltip, ProductRowMenu, Skeleton],
  templateUrl: './product-table.html',
  styleUrl: './product-table.scss',
})
export class ProductTable {
  readonly products = input.required<readonly Product[]>();
  readonly loading = input(false);
  readonly skeletonRows = input<number>(DEFAULT_PAGE_SIZE);
  readonly edit = output<Product>();
  readonly remove = output<Product>();

  protected readonly placeholderRows = computed(() =>
    Array.from({ length: this.skeletonRows() }, (_, index) => index),
  );
}
