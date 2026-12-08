import { Routes } from '@angular/router';

export const USER_ROUTES: Routes = [
  {
    path: 'conta',
    loadComponent: () =>
      import('./conta/conta').then((m) => m.Conta),
  }
];
