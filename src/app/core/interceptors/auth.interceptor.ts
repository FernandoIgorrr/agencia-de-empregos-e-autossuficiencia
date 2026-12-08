// src/app/core/interceptors/auth.interceptor.ts
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { Auth } from '../auth/auth';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(Auth);
  const router = inject(Router);
  const token = auth.getToken();

  let request = req;
  if (token) {
    request = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
  }

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && error.error?.error === 'token_expired') {
        auth.logout();

        // Redireciona para o login passando um queryParam informando a expiração
        void router.navigate(['/'], {
          queryParams: { sessionExpired: 'true', mensagem: 'Sua sessão expirou. Por favor, faça login novamente.' }
        });
      } else if (error.status === 401 && error.error?.error === 'token_invalid') {
        auth.logout();

        // Redireciona para o login passando um queryParam informando a inválido
        void router.navigate(['/'], {
          queryParams: { sessionInvalid: 'true', mensagem: 'Token inválido. Por favor, faça login novamente.' }
        });
      }

      return throwError(() => error);
    })
  );
};
