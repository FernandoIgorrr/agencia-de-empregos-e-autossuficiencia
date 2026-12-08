import { Component, effect, input, output, signal } from '@angular/core';
import { AnuncioDeVagas } from '../../../core/models/anuncio-de-vagas.model';

const TAMANHO_MAXIMO_MB = 5;

@Component({
  selector: 'app-candidatura-form',
  templateUrl: './candidatura-form.html',
  styleUrl: './candidatura-form.scss',
})
export class CandidaturaForm {
  isOpen = input(false);
  vaga = input<AnuncioDeVagas | null>(null);
  enviando = input(false);

  closeModal = output<void>();
  enviar = output<File>();

  readonly tamanhoMaximoMb = TAMANHO_MAXIMO_MB;

  arquivo = signal<File | null>(null);
  erro = signal<string | null>(null);

  constructor() {
    // ao fechar o modal, esquece o arquivo e o erro da última vez
    effect(() => {
      if (!this.isOpen()) {
        this.arquivo.set(null);
        this.erro.set(null);
      }
    });
  }

  aoSelecionarArquivo(event: Event): void {
    const campo = event.target as HTMLInputElement;
    const escolhido = campo.files?.[0] ?? null;

    this.erro.set(null);
    this.arquivo.set(null);

    if (!escolhido) return;

    const ehPdf =
      escolhido.type === 'application/pdf' || escolhido.name.toLowerCase().endsWith('.pdf');

    if (!ehPdf) {
      this.erro.set('Envie o currículo em formato PDF.');
      campo.value = '';
      return;
    }

    if (escolhido.size > TAMANHO_MAXIMO_MB * 1024 * 1024) {
      this.erro.set(`O arquivo passa de ${TAMANHO_MAXIMO_MB} MB.`);
      campo.value = '';
      return;
    }

    this.arquivo.set(escolhido);
  }

  enviarCandidatura(): void {
    const arquivo = this.arquivo();
    if (!arquivo) {
      this.erro.set('Selecione seu currículo em PDF.');
      return;
    }
    this.enviar.emit(arquivo);
  }

  fechar(): void {
    this.closeModal.emit();
  }
}