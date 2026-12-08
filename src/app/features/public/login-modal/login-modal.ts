import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthModal } from '../../../core/auth/auth-modal';
import { RecuperarSenhaModalService } from '../services/recuperar-senha-modal.service';
import { Auth } from '../../../core/auth/auth';

@Component({
  selector: 'app-login-modal',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login-modal.html',
  styleUrl: './login-modal.scss',
})
export class LoginModal {
  private fb = inject(FormBuilder);
  private auth = inject(Auth);
  authModal = inject(AuthModal);
  recuperarSenhaModalService = inject(RecuperarSenhaModalService);

  submitting = signal(false);
  errorMessage = signal<string | null>(null);

  isRecuperacaoDeSenhaAberto = false;

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    senha: ['', Validators.required],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set(null);
    const value = this.form.getRawValue();

    this.auth.login({ login: value.email!, senha: value.senha! }).subscribe({
      next: () => {
        this.submitting.set(false);
        this.authModal.close();
        this.form.reset();
      },
      error: (res) => {
        if (res.status === 423) {
          this.errorMessage.set('Conta bloqueada. Entre em contato com o administrador.');
          this.submitting.set(false);
        } else {
          this.submitting.set(false);
          this.errorMessage.set('E-mail ou senha inválidos.');
        }
      },
    });
  }

  abrirRecuperarSenha(): void {
    this.recuperarSenhaModalService.open();
  }

  close(): void {
    this.authModal.close();
    this.errorMessage.set(null);
  }

  onOverlayClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.close();
    }
  }
}
