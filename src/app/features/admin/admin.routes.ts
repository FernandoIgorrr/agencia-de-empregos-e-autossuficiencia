import { Routes } from '@angular/router';

export const ADMIN_ROUTES: Routes = [
  {
    path: 'dashboard',
    loadComponent: () => import('./admin-dashboard/admin-dashboard').then((m) => m.AdminDashboard),
  },
  {
    path: 'empregadores',
    loadComponent: () =>
      import('./gerencia-de-empregadores/gerencia-de-empregadores').then(
        (m) => m.GerenciaDeEmpregadores,
      ),
  },
  {
    path: 'vagas',
    loadComponent: () =>
      import('./gerencia-de-anuncios-de-vagas/gerencia-de-anuncios-de-vagas').then(
        (m) => m.GerenciaDeAnunciosDeVagas,
      ),
  },
  {
    path: 'vaga/:anuncioId',
    loadComponent: () =>
      import('./anuncio-detalhes-card/anuncio-detalhes-card').then((m) => m.AnuncioDetalhesCard),
  },
  {
    path: 'candidatos',
    loadComponent: () =>
      import('./gerencia-de-candidatos/gerencia-de-candidatos').then((m) => m.GerenciaDeCandidatos),
  },

  {
    path: 'candidato/:id',
    loadComponent: () => import('./candidato/candidato').then((m) => m.Candidato),
  },
  {
    path: 'noticias-de-cursos',
    loadComponent: () =>
      import('./gerencia-de-noticias-de-cursos/gerencia-de-noticias-de-cursos').then(
        (m) => m.GerenciaDeNoticiasDeCursos
      ),
  }
];
