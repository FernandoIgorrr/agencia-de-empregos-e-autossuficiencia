import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Sidebar } from '../../../core/services/side-bar';
import { Auth } from '../../../core/auth/auth';

interface SidebarItem {
  icon: string;
  label: string;
  route: string;
}

@Component({
  selector: 'app-admin-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './admin-side-bar.html',
  styleUrl: './admin-side-bar.scss',
})
export class AdminSideBar {
  auth = inject(Auth);
  sidebarService = inject(Sidebar);

  readonly items: SidebarItem[] = [
    { icon: 'ti-layout-dashboard', label: 'Dashboard', route: 'admin/dashboard' },
    { icon: 'ti-briefcase', label: 'Vagas', route: 'admin/vagas' },
    { icon: 'ti-building', label: 'Empregadores', route: 'admin/empregadores' },
    { icon: 'ti-users', label: 'Candidatos', route: 'admin/candidatos' },
    { icon: 'ti-book', label: 'Notícias de Cursos', route: 'admin/noticias-de-cursos' },
  ];
}
