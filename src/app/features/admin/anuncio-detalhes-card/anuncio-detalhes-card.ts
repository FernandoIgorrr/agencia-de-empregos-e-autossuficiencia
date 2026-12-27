import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UUID } from 'crypto';
import { forkJoin } from 'rxjs';
import { AnuncioDeVagasService } from '../../../core/services/anuncio-de-vagas.service';
import { CandidaturaService } from '../../../core/services/candidatura.service';
import { StringUtil } from '../../../core/services/string.util';
import { ToastService } from '../../../core/services/toast.service';
import { AnuncioDeVagas, AnuncioStatus } from '../../../core/models/anuncio-de-vagas.model';
import { CandidaturaParaListarDTO } from '../../../core/dto/candidatura-para-listar-dto';
import { formatarCpf, formatarTelefone, somenteDigitos } from '../../../core/utils/validacoes.util';
import { salvarArquivo } from '../../../core/utils/download.utils';

type Ordem = 'recentes' | 'antigas' | 'nome';

@Component({
  imports: [DatePipe, RouterLink],
  selector: 'app-anuncio-detalhes-card',
  styleUrl: './anuncio-detalhes-card.scss',
  templateUrl: './anuncio-detalhes-card.html',
})
export class AnuncioDetalhesCard {
  // id da vaga (vem do :anuncio da rota, com withComponentInputBinding)
  anuncioId = input.required<UUID>();

  private anuncioService = inject(AnuncioDeVagasService);
  private candidaturaService = inject(CandidaturaService);
  private toast = inject(ToastService);
  private stringUtil = inject(StringUtil);

      protected readonly AnuncioStatus = AnuncioStatus;


  // usadas no template
  readonly formatarCpf = formatarCpf;
  readonly formatarTelefone = formatarTelefone;

  anuncio = signal<AnuncioDeVagas | null>(null);
  candidaturas = signal<CandidaturaParaListarDTO[]>([]);
  carregando = signal(true);
  erro = signal(false);

  filtro = signal('');
  ordem = signal<Ordem>('recentes');

  // id da candidatura cujo currículo está sendo baixado agora
  baixandoId = signal<number | null>(null);
  baixandoZip = signal(false);

  salarioFormatado = computed(() => {
    const salario = this.anuncio()?.salario;
    if (!salario) return 'A combinar';
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(salario);
  });

  textoQuantidade = computed(() => {
    const qtd = this.anuncio()?.quantidadeDeVagas ?? 0;
    return qtd === 1 ? '1 vaga' : `${qtd} vagas`;
  });

  // só habilita o ZIP se existir pelo menos um currículo para baixar
  podeBaixarTodos = computed(() => this.candidaturas().some((c) => !!c.curriculoUrl));

  // lista que aparece na tela: filtro de texto + ordenação
  candidaturasExibidas = computed(() => {
    const termos = this.stringUtil.normalizar(this.filtro()).split(' ').filter(Boolean);

    const filtradas = this.candidaturas().filter((c) => {
      if (termos.length === 0) return true;
      const texto = this.stringUtil.normalizar(textoBuscavel(c));
      return termos.every((termo) => texto.includes(termo));
    });

    return [...filtradas].sort(comparadorPara(this.ordem()));
  });

  constructor() {
    // carrega quando a página abre (e de novo se o id da vaga mudar)
    effect(() => {
      const id = this.anuncioId();
      untracked(() => this.carregar(id));
    });
  }

  recarregar(): void {
    this.carregar(this.anuncioId());
  }

  private carregar(id: UUID): void {
    this.carregando.set(true);
    this.erro.set(false);

    forkJoin({
      vaga: this.anuncioService.buscarPorId(id),
      candidaturas: this.candidaturaService.listarPorAnuncio(id),
    }).subscribe({
      next: ({ vaga, candidaturas }) => {
        this.anuncio.set(vaga);
        this.candidaturas.set(candidaturas);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set(true);
        this.carregando.set(false);
      },
    });
  }

  aoMudarOrdem(event: Event): void {
    this.ordem.set((event.target as HTMLSelectElement).value as Ordem);
  }

  baixarCurriculo(candidatura: CandidaturaParaListarDTO): void {
    this.baixandoId.set(candidatura.id);

    this.candidaturaService.baixarCurriculo(candidatura.id).subscribe({
      next: (arquivo) => {
        salvarArquivo(arquivo, `Currículo - ${candidatura.candidato.nome}.pdf`);
        this.baixandoId.set(null);
      },
      error: () => {
        this.baixandoId.set(null);
        this.toast.erro('Não foi possível baixar este currículo.');
      },
    });
  }

  baixarTodos(): void {
    const vaga = this.anuncio();
    if (!vaga) return;

    this.baixandoZip.set(true);

    this.candidaturaService.baixarTodosOsCurriculos(vaga.id).subscribe({
      next: (arquivo) => {
        salvarArquivo(arquivo, `Currículos - ${vaga.titulo}.zip`);
        this.baixandoZip.set(false);
      },
      error: () => {
        this.baixandoZip.set(false);
        this.toast.erro('Não foi possível gerar o arquivo ZIP.');
      },
    });
  }

  iniciais(nome: string): string {
    const partes = nome.trim().split(/\s+/).filter(Boolean);
    if (partes.length === 0) return '?';
    const primeira = partes[0][0];
    const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
    return (primeira + ultima).toUpperCase();
  }

  linkDeTelefone(telefone: string): string {
    return `tel:${somenteDigitos(telefone)}`;
  }
}

// tudo que a busca consegue encontrar em uma candidatura
function textoBuscavel(c: CandidaturaParaListarDTO): string {
  return [
    c.candidato.nome,
    c.candidato.email,
    somenteDigitos(c.candidato.cpf),
    somenteDigitos(c.candidato.telefone),
    c.candidato.cidade,
    c.candidato.areasDeInteresse.join(', '),
  ].join(' ');
}

const dataDe = (c: CandidaturaParaListarDTO): number => new Date(c.criadoEm).getTime();

function comparadorPara(ordem: Ordem): (a: CandidaturaParaListarDTO, b: CandidaturaParaListarDTO) => number {
  switch (ordem) {
    case 'antigas':
      return (a, b) => dataDe(a) - dataDe(b);
    case 'nome':
      return (a, b) => a.candidato.nome.localeCompare(b.candidato.nome, 'pt-BR');
    default:
      return (a, b) => dataDe(b) - dataDe(a);
  }
}
