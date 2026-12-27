import { Routes } from '@angular/router';
import { authGuard, adminGuard, webmasterGuard } from './core/auth/auth-guard';

export const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./features/public/public.routes').then((m) => m.PUBLIC_ROUTES),
  },
  {
    path: 'webmaster',
    canActivate: [webmasterGuard],
    loadChildren: () => import('./features/webmaster/webmaster.routes').then((m) => m.WEBMASTER_ROUTES),
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadChildren: () => import('./features/admin/admin.routes').then((m) => m.ADMIN_ROUTES),
  },
  {
    path: 'user',
    canActivate: [authGuard],
    loadChildren: () => import('./features/user/user.routes').then((m) => m.USER_ROUTES),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
