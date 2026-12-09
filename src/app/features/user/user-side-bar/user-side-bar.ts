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
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-user-sidebar',
  styleUrl: './user-side-bar.scss',
  templateUrl: './user-side-bar.html',
})
export class UserSideBar {
  auth = inject(Auth);
  sidebarService = inject(Sidebar);

  readonly items: SidebarItem[] = [
    { icon: 'ti-layout-dashboard', label: 'Dashboard', route: 'user/dashboard' },
    { icon: 'ti-settings', label: 'Conta', route: 'user/conta' },
  ];
}
