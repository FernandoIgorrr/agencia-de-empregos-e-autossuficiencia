import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthModal } from '../../../core/auth/auth-modal';
import { ToastService } from '../../../core/services/toast.service';
import { UsuarioService } from '../../../core/services/usuario.service';
import { Auth } from '../../../core/auth/auth';

type Estado = 'validando' | 'formulario' | 'invalido' | 'concluido';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-redefinir-email',
  styleUrl: './redefinir-email.scss',
  templateUrl: './redefinir-email.html',
})
export class RedefinirEmail implements OnInit{
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private auth = inject(Auth);
  private usuarioService = inject(UsuarioService);
  private authModal = inject(AuthModal);
  private toast = inject(ToastService);

  estado = signal<Estado>('validando');
  enviando = signal(false);

  private token = '';

  form: FormGroup = this.fb.group(
    {
      novoEmail: ['', [Validators.required, Validators.email]],
      confirmarEmail: ['', [Validators.required, Validators.email]],
    },
    { validators: [emailsConferem] }
  );

  get f() {
    return this.form.controls;
  }

  ngOnInit(): void {

    this.token = this.route.snapshot.queryParamMap.get('token') ?? '';

    // Tira o token da barra de endereço: ele não fica no histórico do navegador
    // nem aparece se a pessoa copiar a URL ou compartilhar a tela.
    /* void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { token: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    }); */

    if (!this.token) {
      this.estado.set('invalido');
      return;
    }

    // Pergunta ao back se o link ainda vale (não consome o link).
    this.usuarioService.validarLinkDeRedefinicao(this.token).subscribe({
      next: () => this.estado.set('formulario'),
      error: () => this.estado.set('invalido'),
    });
  }

  redefinir(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.enviando.set(true);
    this.usuarioService.redefinirEmail(this.token, this.form.value.novoEmail).subscribe({
      next: () => {
        this.enviando.set(false);
        this.estado.set('concluido');
      },
      error: (erro: HttpErrorResponse) => {
        this.enviando.set(false);

        if (erro.status === 400) {
          // o link foi usado ou expirou enquanto a pessoa digitava
          this.estado.set('invalido');
          return;
        }

        this.toast.erro('Não foi possível redefinir o email. Tente novamente.');
      },
    });
  }

  abrirLogin(): void {
    this.authModal.open();
  }
}

function emailsConferem(grupo: AbstractControl): ValidationErrors | null {
  const novo = grupo.get('novoEmail')?.value;
  const confirmar = grupo.get('confirmarEmail')?.value;
  return novo && confirmar && novo !== confirmar ? { emailsDiferentes: true } : null;
}
