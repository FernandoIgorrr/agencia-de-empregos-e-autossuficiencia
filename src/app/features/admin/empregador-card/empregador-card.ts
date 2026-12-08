import { Component, ElementRef, effect, input, output, signal, viewChild } from '@angular/core';
import { Empregador } from '../../../core/models/empregador.model';

@Component({
  selector: 'app-empregador-card',
  templateUrl: './empregador-card.html',
  styleUrl: './empregador-card.scss',
})
export class EmpregadorCard {
  empregador = input.required<Empregador>();

  // avisa quem usa o card que o nome foi alterado; a chamada à API fica com o pai
  editar = output<Empregador>();

  editando = signal(false);

  private campo = viewChild<ElementRef<HTMLInputElement>>('campo');

  constructor() {
    // quando o campo de edição aparece, já foca e seleciona o texto
    effect(() => {
      const input = this.campo()?.nativeElement;
      if (input) {
        input.focus();
        input.select();
      }
    });
  }

  iniciarEdicao(): void {
    this.editando.set(true);
  }

  cancelar(): void {
    this.editando.set(false);
  }

  salvar(novoNome: string): void {
    const nome = novoNome.trim();

    // vazio ou igual ao atual: nada a salvar
    if (!nome || nome === this.empregador().nome) {
      this.cancelar();
      return;
    }

    this.editar.emit({ id: this.empregador().id, nome });
    this.editando.set(false);
  }
}