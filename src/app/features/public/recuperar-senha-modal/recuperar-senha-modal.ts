import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RecuperarSenhaModalService } from '../services/recuperar-senha-modal.service';
import {
  ReactiveFormsModule,
  AbstractControl,
  ValidationErrors,
  ValidatorFn,
  FormBuilder,
  Validators,
} from '@angular/forms';
import { UsuarioService } from '../../../core/services/usuario.service';
import { HttpErrorResponse } from '@angular/common/http';
import { RedefinicaoTipo } from '../../../core/enums/redefinicao-tipo';

@Component({
  imports: [CommonModule, ReactiveFormsModule],
  selector: 'app-recuperar-senha-modal',
  styleUrl: './recuperar-senha-modal.scss',
  templateUrl: './recuperar-senha-modal.html',
})
export class RecuperarSenhaModal {
  private fb = inject(FormBuilder);
  recuperarSenhaModalService = inject(RecuperarSenhaModalService);
  //private candidatoService = inject(CandidatoService);
  private usuarioService = inject(UsuarioService);

  submitting = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set(null);
    const value = this.form.getRawValue();

    this.usuarioService.solicitarRedefinicao(value.email!,RedefinicaoTipo.SENHA).subscribe({
      next: () => {
        this.submitting.set(false);
        this.successMessage.set(
          'Se o e-mail estiver cadastrado, você receberá instruções no mesmo para recuperar sua senha.',
        );
        this.form.reset();
      },
      error: (erro: HttpErrorResponse) => {
        this.submitting.set(false);
        this.errorMessage.set(
          erro.status === 429
            ? 'Muitas tentativas. Aguarde alguns minutos e tente novamente.'
            : 'Ocorreu um erro ao tentar recuperar a senha. Por favor, tente novamente.',
        );
      },
    });
  }

  onOverlayClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.close();
    }
  }

  close(): void {
    this.recuperarSenhaModalService.close();
    this.errorMessage.set(null);
  }
}

/* // Função que valida se o valor inserido é um E-mail válido OU um CPF válido
export function emailOrCpfValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (!value) {
      return null; // O Validators.required já cuida de campos vazios
    }

    const cleanValue = value.trim();

    // Expressões regulares para checar E-mail e CPF
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    // Aceita CPF com ou sem máscara (11 dígitos numéricos)
    const cpfRegex = /^(\d{3}\.\d{3}\.\d{3}-\d{2}|\d{11})$/;

    const isValidEmail = emailRegex.test(cleanValue);
    const isValidCpf = cpfRegex.test(cleanValue);

    // Se não for nem um nem outro, retorna o erro 'emailOrCpf'
    return isValidEmail || isValidCpf ? null : { emailOrCpf: true };
  };
} */
