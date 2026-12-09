import { Routes } from '@angular/router';

export const USER_ROUTES: Routes = [
   {
    path: 'dashboard',
    loadComponent: () =>
      import('./dashboard/dashboard').then((m) => m.Dashboard),
  },
  {
    path: 'conta',
    loadComponent: () =>
      import('./conta/conta').then((m) => m.Conta),
  }
];
