import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from './auth';

// Qualquer usuário logado (candidato ou admin)
export const authGuard: CanActivateFn = () => {
  const auth = inject(Auth);
  const router = inject(Router);

  return auth.isLoggedIn() && auth.isUser() ? true : router.parseUrl('/');
};

// Administrador ou webmaster (telas de admin)
export const adminGuard: CanActivateFn = () => {
  const auth = inject(Auth);
  const router = inject(Router);

  return auth.isLoggedIn() && auth.isAdmin() ? true : router.parseUrl('/');
};

// Só webmaster
export const webmasterGuard: CanActivateFn = () => {
  const auth = inject(Auth);
  const router = inject(Router);

  return auth.isLoggedIn() && auth.isWebmaster() ? true : router.parseUrl('/');
};

