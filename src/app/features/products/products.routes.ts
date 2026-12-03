import { Routes } from '@angular/router';

export const PRODUCTS_ROUTES: Routes = [
  {
    path: '',
    title: 'Productos financieros',
    loadComponent: () => import('./pages/product-list.page').then((m) => m.ProductListPage),
  },
  {
    path: 'new',
    title: 'Agregar producto',
    loadComponent: () => import('./pages/product-create.page').then((m) => m.ProductCreatePage),
  },
  {
    path: ':id/edit',
    title: 'Editar producto',
    loadComponent: () => import('./pages/product-edit.page').then((m) => m.ProductEditPage),
  },
];
