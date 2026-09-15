import { Routes } from '@angular/router';

export const PUBLIC_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./job-list/job-list').then((m) => m.JobList),
  },
  {
    path: 'vaga/:id',
    loadComponent: () =>
      import('./job-detail/job-detail').then(
        (m) => m.JobDetail
      ),
  },
  {
    path: 'enviar-curriculo',
    loadComponent: () =>
      import('./resume-submit/resume-submit').then(
        (m) => m.ResumeSubmit
      ),
  },
];
