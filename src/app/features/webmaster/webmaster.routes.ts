import { Routes } from '@angular/router';

export const WEBMASTER_ROUTES: Routes = [
  {
    path: 'dashboard',
    loadComponent: () => import('./webmaster-dashboard/webmaster-dashboard').then((m) => m.WebmasterDashboard),
  },
];
