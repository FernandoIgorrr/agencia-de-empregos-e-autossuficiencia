import { Routes } from '@angular/router';

export const PUBLIC_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./home/home').then((m) => m.Home),
  },
  {
    path: 'vagas',
    loadComponent: () =>
      import('./anuncios-de-vagas/anuncios-de-vagas').then((m) => m.AnunciosDeVagas),
  },
  {
    path: 'vaga/:id',
    loadComponent: () => import('./vaga-detalhes/vaga-detalhes').then((m) => m.VagaDetalhes),
  },
  {
    path: 'redefinir-senha',
    loadComponent: () => import('./redefinir-senha/redefinir-senha').then((m) => m.RedefinirSenha),
  },
   {
    path: 'redefinir-email',
    loadComponent: () => import('./redefinir-email/redefinir-email').then((m) => m.RedefinirEmail),
  },
];
