import { DatePipe } from '@angular/common';
import { Component, computed, output, input, signal } from '@angular/core';
import { AnuncioDeVagas, AnuncioStatus } from '../../../core/models/anuncio-de-vagas.model';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-anuncio-de-vagas-card',
  imports: [DatePipe,RouterLink],
  templateUrl: './anuncio-de-vagas-card.html',
  styleUrl: './anuncio-de-vagas-card.scss',
})
export class AnuncioDeVagasCard {
  anuncio = input.required<AnuncioDeVagas>();
  desativar = output<AnuncioDeVagas['id']>();
  ativar = output<AnuncioDeVagas['id']>();
  encerrar = output<AnuncioDeVagas['id']>();
  editar = output<AnuncioDeVagas>();

    protected readonly AnuncioStatus = AnuncioStatus;


  modoAdmin = input(true);

  // true quando o candidato logado já se candidatou a esta vaga
  candidatado = input(false);

  expandido = signal(false);
  confirmando_desativacao = signal(false);
  confirmando_ativacao = signal(false);
  confirmando_encerramento = signal(false);

  // salário null ou 0 significa "a combinar"
  salarioFormatado = computed(() => {
    const salario = this.anuncio().salario;
    if (!salario) return 'A combinar';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(salario);
  });

  textoQuantidade = computed(() => {
    const qtd = this.anuncio().quantidadeDeVagas;
    return qtd === 1 ? '1 vaga' : `${qtd} vagas`;
  });

  alternar(): void {
    this.expandido.update((aberto) => !aberto);
    if (!this.expandido()) {
      this.confirmando_desativacao.set(false);
      this.confirmando_ativacao.set(false);
    }
  }


  confirmarDesativacao(): void {
    this.desativar.emit(this.anuncio().id);
    this.confirmando_desativacao.set(false);
  }

  confirmarAtivacao(): void {
    this.ativar.emit(this.anuncio().id);
    this.confirmando_ativacao.set(false);
  }

  confirmarEncerramento(): void {
    this.encerrar.emit(this.anuncio().id);
    this.confirmando_encerramento.set(false);
  }


  pedirEdicao(): void {
    this.editar.emit(this.anuncio());
  }


}
