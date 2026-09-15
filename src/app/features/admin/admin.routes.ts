import { Routes } from '@angular/router';

export const ADMIN_ROUTES: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./admin-login/admin-login').then(
        (m) => m.AdminLogin
      ),
  },
  {
    path: '',
    loadComponent: () =>
      import('./admin-dashboard/admin-dashboard').then(
        (m) => m.AdminDashboard
      ),
  },
  {
    path: 'empresas',
    loadComponent: () =>
      import('./employer-management/employer-management').then(
        (m) => m.EmployerManagement
      ),
  },
  {
    path: 'vagas',
    loadComponent: () =>
      import(
        './job-posting-management/job-posting-management'
      ).then((m) => m.JobPostingManagement),
  },
  {
    path: 'curriculos',
    loadComponent: () =>
      import('./candidate-list/candidate-list').then(
        (m) => m.CandidateList
      ),
  },
];
