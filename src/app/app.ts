import { Component, signal, inject, OnInit, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterOutlet, ActivatedRoute, Router, RouterLink } from '@angular/router';

import { LoginModal } from './features/public/login-modal/login-modal';
import { RecuperarSenhaModal } from './features/public/recuperar-senha-modal/recuperar-senha-modal';
import { AuthModal } from './core/auth/auth-modal';
import { Sidebar } from './core/services/side-bar';
import { ToastService } from './core/services/toast.service';
import { AdminSideBar } from './features/admin/admin-side-bar/admin-side-bar';
import { CandidatoForm } from './features/public/candidato-form/candidato-form';
import { CandidatoCadastroDTO } from './core/dto/candidato-cadastro-dto';
import { CandidatoService } from './core/services/candidato.service';
import { HttpErrorResponse } from '@angular/common/http';
import { UserSideBar } from './features/user/user-side-bar/user-side-bar';
import { Auth } from './core/auth/auth';

interface navBarItem {
  label: string;
  route: string;
}

@Component({
  imports: [RouterOutlet, LoginModal, RecuperarSenhaModal, AdminSideBar, UserSideBar, CandidatoForm, RouterLink],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App implements OnInit {
  erro = signal(false);
  menssagemDeErro = signal('');
  enviando = signal(false);
  isCadastroAberto = false;

  protected readonly title = signal('agencia-de-empregos-e-autossuficiencia');

  readonly items: navBarItem[] = [
    { label: 'Nossa Cultura', route: '/nossa-cultura' },
    { label: 'Benefícios', route: '/beneficios' },
    { label: 'Vagas', route: '/vagas' },
    { label: 'Cursos', route: '/cursos' },
  ];


  toast = inject(ToastService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  authModal = inject(AuthModal);
  auth = inject(Auth);
  sideBar = inject(Sidebar);
  candidatoService = inject(CandidatoService);

  private timeoutId?: ReturnType<typeof setTimeout>;

  ngOnInit() {
    this.route.queryParams
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(params => {
        if (params['sessionExpired'] === 'true' || params['sessionInvalid'] === 'true') {
          this.toast.erro(params['mensagem'] || 'Sua sessão expirou.');

          this.router.navigate([], {
            relativeTo: this.route,
            queryParams: { sessionExpired: null, sessionInvalid: null, mensagem: null },
            queryParamsHandling: 'merge',
            replaceUrl: true
          });
        }
      });
  }


  cadastrarCandidato(dto: CandidatoCadastroDTO): void {
    this.enviando.set(true);
    this.candidatoService.cadastrar(dto).subscribe({
      next: () => {
        this.enviando.set(false);
        this.isCadastroAberto = false;
        this.toast.sucesso('Cadastro realizado! Faça login para continuar.');
      },
      error: (erro: HttpErrorResponse) => {
        this.enviando.set(false);
        this.toast.erro(
          erro.status === 409
            ? 'Este e-mail ou CPF já está cadastrado.'
            : 'Não foi possível concluir o cadastro.'
        );
      },
    });
  }

  abrirLogin(): void {
    this.authModal.open();
  }


  sair(): void {
    this.auth.logout();
  }

  toggleSidebar(): void {
    this.sideBar.toggle();
  }
}
