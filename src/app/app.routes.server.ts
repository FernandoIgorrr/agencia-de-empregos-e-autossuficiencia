import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'admin/**',
    renderMode: RenderMode.Client,
  },
  {
    path: 'user/**',
    renderMode: RenderMode.Client,
  },
  {
    path: 'redefinir-senha',
    renderMode: RenderMode.Client
  },
  {
    path: 'vaga/:id',
    renderMode: RenderMode.Server,
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
