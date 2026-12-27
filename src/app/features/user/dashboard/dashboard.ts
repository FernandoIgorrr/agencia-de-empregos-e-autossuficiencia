import { HttpErrorResponse } from '@angular/common/http';
import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { AnuncioDeVagasCard } from '../../admin/anuncio-de-vagas-card/anuncio-de-vagas-card';
import { CandidaturaForm } from '../../public/candidatura-form/candidatura-form';
import { CandidatoService } from '../../../core/services/candidato.service';
import { AnuncioDeVagasService } from '../../../core/services/anuncio-de-vagas.service';
import { CandidaturaService } from '../../../core/services/candidatura.service';
import { StringUtil } from '../../../core/services/string.util';
import { ToastService } from '../../../core/services/toast.service';
import { AnuncioDeVagas } from '../../../core/models/anuncio-de-vagas.model';

// quantas vagas aparecem em cada lista do painel
const LIMITE_DE_VAGAS = 6;
const LIMITE_DE_CANDIDATURAS = 5;
const DIAS_PARA_SER_NOVA = 7;

// só o que o painel usa do candidato
interface Perfil {
  nome: string;
  cidade: string;
  areasDeInteresse: string[];
}

@Component({
  imports: [AnuncioDeVagasCard, CandidaturaForm, NgTemplateOutlet, RouterLink],
  selector: 'app-dashboard',
  styleUrl: './dashboard.scss',
  templateUrl: './dashboard.html',
})
export class Dashboard implements OnInit {
  private candidatoService = inject(CandidatoService);
  private anuncioService = inject(AnuncioDeVagasService);
  private candidaturaService = inject(CandidaturaService);
  private stringUtil = inject(StringUtil);
  private toast = inject(ToastService);

  carregando = signal(true);
  erro = signal(false);

  candidato = signal<Perfil | null>(null);
  private ativas = signal<AnuncioDeVagas[]>([]);

  // ids das vagas em que o candidato já se candidatou
  private idsCandidatados = signal<ReadonlySet<AnuncioDeVagas['id']>>(new Set());

  // formulário de currículo
  vagaSelecionada = signal<AnuncioDeVagas | null>(null);
  enviando = signal(false);

  readonly saudacao = this.saudacaoDoDia();

  primeiroNome = computed(() => this.candidato()?.nome.trim().split(/\s+/)[0] ?? '');

  // ---------- Listas ----------

  // vagas abertas na área de interesse do candidato (as que ele ainda não pediu aparecem primeiro)
  vagasDaArea = computed(() => {
    const areas = this.candidato()?.areasDeInteresse;
    if (!areas || areas.length === 0) return [];
    return this.ordenar(this.ativas().filter((vaga) => areas.some((area) => this.mesmoTexto(vaga.area, area))));
  });

  vagasDaAreaExibidas = computed(() => this.vagasDaArea().slice(0, LIMITE_DE_VAGAS));
  restantesNaArea = computed(() => Math.max(0, this.vagasDaArea().length - LIMITE_DE_VAGAS));

  // vagas de outras áreas, mas na cidade do candidato ou remotas
  outrasNaCidade = computed(() => {
    const cidade = this.candidato()?.cidade;
    if (!cidade) return [];

    const idsDaArea = new Set(this.vagasDaArea().map((vaga) => vaga.id));
    return this.ordenar(
      this.ativas().filter(
        (vaga) => !idsDaArea.has(vaga.id) && (vaga.remoto || this.mesmoTexto(vaga.cidade, cidade)),
      ),
    ).slice(0, LIMITE_DE_VAGAS);
  });

  // ---------- Números do topo ----------

  totalAbertas = computed(() => this.ativas().length);

  novasNaSemana = computed(() => {
    const limite = Date.now() - DIAS_PARA_SER_NOVA * 24 * 60 * 60 * 1000;
    return this.ativas().filter((vaga) => new Date(vaga.publicadoEm).getTime() >= limite).length;
  });

  totalCandidaturas = computed(() => this.idsCandidatados().size);

  // ---------- Suas candidaturas ----------

  minhasCandidaturasAbertas = computed(() =>
    this.ativas().filter((vaga) => this.idsCandidatados().has(vaga.id)),
  );

  minhasCandidaturasExibidas = computed(() =>
    this.minhasCandidaturasAbertas().slice(0, LIMITE_DE_CANDIDATURAS),
  );

  // candidaturas em vagas que já saíram do ar (só existem na contagem)
  candidaturasEncerradas = computed(() =>
    Math.max(0, this.totalCandidaturas() - this.minhasCandidaturasAbertas().length),
  );

  // ---------- Áreas com mais vagas ----------

  areasComMaisVagas = computed(() => {
    const contagem = new Map<string, number>();
    for (const vaga of this.ativas()) {
      contagem.set(vaga.area, (contagem.get(vaga.area) ?? 0) + 1);
    }

    const ordenadas = [...contagem.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
    const maior = ordenadas[0]?.[1] ?? 1;
    const minhasAreas = this.candidato()?.areasDeInteresse ?? [];

    return ordenadas.map(([nome, total]) => ({
      nome,
      total,
      percentual: Math.round((total / maior) * 100),
      minha: this.mesmoTexto(nome, minhasAreas.find((area) => this.mesmoTexto(area, nome)) ?? ''),
    }));
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.erro.set(false);

    forkJoin({
      candidato: this.candidatoService.buscarMeusDados(),
      ativas: this.anuncioService.listarAtivas(),
      // se só isto falhar, o painel carrega igual (sem marcar as candidaturas)
      ids: this.candidaturaService.listarMinhasAbertas().pipe(catchError(() => of([]))),
    }).subscribe({
      next: ({ candidato, ativas, ids }) => {
        this.candidato.set(candidato);
        this.ativas.set(ativas);
        this.idsCandidatados.set(new Set(ids));
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set(true);
        this.carregando.set(false);
      },
    });
  }

  jaCandidatou(vaga: AnuncioDeVagas): boolean {
    return this.idsCandidatados().has(vaga.id);
  }

  candidatar(vaga: AnuncioDeVagas): void {
    if (this.jaCandidatou(vaga)) return;
    this.vagaSelecionada.set(vaga);
  }

  enviarCandidatura(curriculo: File): void {
    const vaga = this.vagaSelecionada();
    if (!vaga) return;

    this.enviando.set(true);
    this.candidaturaService.cadastrar(vaga.id, curriculo).subscribe({
      next: () => {
        this.enviando.set(false);
        this.vagaSelecionada.set(null);
        this.marcarComoCandidatado(vaga.id);
        this.toast.sucesso('Candidatura enviada com sucesso!');
      },
      error: (erro: HttpErrorResponse) => {
        this.enviando.set(false);

        if (erro.status === 409) {
          // já tinha se candidatado: fecha o formulário e acerta o card
          this.vagaSelecionada.set(null);
          this.marcarComoCandidatado(vaga.id);
          this.toast.erro('Você já se candidatou a esta vaga.');
          return;
        }

        this.toast.erro('Não foi possível enviar sua candidatura. Código do erro: ' + erro.status + ' - ' + erro.error?.message);

      },
    });
  }

  private marcarComoCandidatado(id: AnuncioDeVagas['id']): void {
    this.idsCandidatados.update((ids) => new Set(ids).add(id));
  }

  // as que o candidato ainda não pediu vêm primeiro; dentro disso, as mais novas
  private ordenar(lista: AnuncioDeVagas[]): AnuncioDeVagas[] {
    return [...lista].sort((a, b) => {
      const jaA = Number(this.jaCandidatou(a));
      const jaB = Number(this.jaCandidatou(b));
      if (jaA !== jaB) return jaA - jaB;
      return new Date(b.publicadoEm).getTime() - new Date(a.publicadoEm).getTime();
    });
  }

  private mesmoTexto(a: string, b: string): boolean {
    return this.stringUtil.normalizar(a) === this.stringUtil.normalizar(b);
  }

  private saudacaoDoDia(): string {
    const hora = new Date().getHours();
    if (hora < 12) return 'Bom dia';
    if (hora < 18) return 'Boa tarde';
    return 'Boa noite';
  }
}
