import { DatePipe, NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { AnuncioDeVagasService } from '../../../core/services/anuncio-de-vagas.service';
import { CandidaturaService } from '../../../core/services/candidatura.service';
import { CandidatoService } from '../../../core/services/candidato.service';
import { EmpregadorService } from '../../../core/services/empregador.service';
import { StringUtil } from '../../../core/services/string.util';
import { AnuncioDeVagas } from '../../../core/models/anuncio-de-vagas.model';
import { Candidato } from '../../../core/models/candidato.model';
import { Empregador } from '../../../core/models/empregador.model';
import { ResumoDeCandidaturas } from '../../../core/dto/resumo-de-candidaturas-dto';

const LIMITE_DAS_LISTAS = 5;
const DIAS_PARA_VAGA_ANTIGA = 30;
const UM_DIA_EM_MS = 24 * 60 * 60 * 1000;

@Component({
  imports: [DatePipe, NgTemplateOutlet, RouterLink],
  selector: 'app-admin-dashboard',
  styleUrl: './admin-dashboard.scss',
  templateUrl: './admin-dashboard.html',
})
export class AdminDashboard implements OnInit {
  private anuncioService = inject(AnuncioDeVagasService);
  private candidaturaService = inject(CandidaturaService);
  private candidatoService = inject(CandidatoService);
  private empregadorService = inject(EmpregadorService);
  private stringUtil = inject(StringUtil);

  carregando = signal(true);
  erro = signal(false);

  private ativas = signal<AnuncioDeVagas[]>([]);
  private inativas = signal<AnuncioDeVagas[]>([]);
  empregadores = signal<Empregador[]>([]);
  candidatos = signal<Candidato[]>([]);

  // null quando o back ainda não tem o endpoint (ou ele falhou): os blocos de candidaturas somem
  resumo = signal<ResumoDeCandidaturas | null>(null);

  readonly saudacao = this.saudacaoDoDia();

  // ---------- Números do topo ----------

  totalAtivas = computed(() => this.ativas().length);
  totalInativas = computed(() => this.inativas().length);
  totalEmpresas = computed(() => this.empregadores().length);
  totalCandidatos = computed(() => this.candidatos().length);

  // ---------- Candidaturas por vaga ----------

  private candidaturasPorVaga = computed(() => {
    const mapa = new Map<AnuncioDeVagas['id'], number>();
    for (const item of this.resumo()?.porAnuncio ?? []) {
      mapa.set(item.anuncioId, item.total);
    }
    return mapa;
  });

  // vagas abertas em que ninguém se candidatou ainda (as mais antigas primeiro)
  semCandidaturas = computed(() => {
    if (!this.resumo()) return [];
    const contagem = this.candidaturasPorVaga();
    return this.ativas()
      .filter((vaga) => !contagem.has(vaga.id))
      .sort((a, b) => dataDe(a) - dataDe(b));
  });
  semCandidaturasTopo = computed(() => this.semCandidaturas().slice(0, LIMITE_DAS_LISTAS));

  vagasComMaisCandidaturas = computed(() => {
    const contagem = this.candidaturasPorVaga();
    return this.ativas()
      .map((vaga) => ({ vaga, total: contagem.get(vaga.id) ?? 0 }))
      .filter((item) => item.total > 0)
      .sort((a, b) => b.total - a.total)
      .slice(0, LIMITE_DAS_LISTAS);
  });

  // ---------- Vagas ----------

  abertasHaMuitoTempo = computed(() => {
    const limite = Date.now() - DIAS_PARA_VAGA_ANTIGA * UM_DIA_EM_MS;
    return this.ativas()
      .filter((vaga) => dataDe(vaga) < limite)
      .sort((a, b) => dataDe(a) - dataDe(b));
  });
  abertasHaMuitoTempoTopo = computed(() => this.abertasHaMuitoTempo().slice(0, LIMITE_DAS_LISTAS));

  recentes = computed(() =>
    [...this.ativas(), ...this.inativas()]
      .sort((a, b) => dataDe(b) - dataDe(a))
      .slice(0, LIMITE_DAS_LISTAS),
  );

  // ---------- Empresas ----------

  private nomesDeEmpresasComVaga = computed(
    () => new Set(this.ativas().map((vaga) => this.normalizar(vaga.empregador))),
  );

  // empresas cadastradas sem nenhuma vaga aberta: boas candidatas para um contato
  empresasSemVaga = computed(() =>
    this.empregadores().filter((empresa) => !this.nomesDeEmpresasComVaga().has(this.normalizar(empresa.nome))),
  );
  empresasSemVagaTopo = computed(() => this.empresasSemVaga().slice(0, LIMITE_DAS_LISTAS));

  empresasComMaisVagas = computed(() => {
    const contagem = new Map<string, number>();
    for (const vaga of this.ativas()) {
      contagem.set(vaga.empregador, (contagem.get(vaga.empregador) ?? 0) + 1);
    }

    const ordenadas = [...contagem.entries()].sort((a, b) => b[1] - a[1]).slice(0, LIMITE_DAS_LISTAS);
    const maior = ordenadas[0]?.[1] ?? 1;

    return ordenadas.map(([nome, total]) => ({
      nome,
      total,
      percentual: Math.round((total / maior) * 100),
    }));
  });

  // ---------- Oferta x demanda por área ----------

  // para cada área: quantas vagas abertas existem e quantos candidatos têm interesse nela
  ofertaEDemanda = computed(() => {
    const mapa = new Map<string, { nome: string; vagas: number; candidatos: number }>();

    const entrada = (nome: string) => {
      const chave = this.normalizar(nome);
      let atual = mapa.get(chave);
      if (!atual) {
        atual = { nome, vagas: 0, candidatos: 0 };
        mapa.set(chave, atual);
      }
      return atual;
    };

    for (const vaga of this.ativas()) {
      entrada(vaga.area).vagas++;
    }
    for (const candidato of this.candidatos()) {
      for (const area of areasDoCandidato(candidato)) {
        entrada(area).candidatos++;
      }
    }

    const linhas = [...mapa.values()]
      .sort((a, b) => b.candidatos - a.candidatos || b.vagas - a.vagas)
      .slice(0, 6);

    const maior = Math.max(1, ...linhas.map((linha) => Math.max(linha.vagas, linha.candidatos)));

    return linhas.map((linha) => ({
      ...linha,
      percentualDeVagas: Math.round((linha.vagas / maior) * 100),
      percentualDeCandidatos: Math.round((linha.candidatos / maior) * 100),
      semVagas: linha.vagas === 0 && linha.candidatos > 0,
    }));
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.erro.set(false);

    forkJoin({
      ativas: this.anuncioService.listarAtivas(),
      inativas: this.anuncioService.listarInativas(),
      empregadores: this.empregadorService.listar(),
      // o que for opcional não derruba o painel: o bloco correspondente só não aparece
      candidatos: this.candidatoService.listar().pipe(catchError(() => of([] as Candidato[]))),
      resumo: this.candidaturaService.resumo().pipe(catchError(() => of(null))),
    }).subscribe({
      next: ({ ativas, inativas, empregadores, candidatos, resumo }) => {
        this.ativas.set(ativas);
        this.inativas.set(inativas);
        this.empregadores.set(empregadores);
        this.candidatos.set(candidatos);
        this.resumo.set(resumo);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set(true);
        this.carregando.set(false);
      },
    });
  }

  diasAberta(vaga: AnuncioDeVagas): number {
    return Math.floor((Date.now() - dataDe(vaga)) / UM_DIA_EM_MS);
  }

  plural(quantidade: number, singular: string, plural: string): string {
    return quantidade === 1 ? singular : plural;
  }

  private normalizar(texto: string): string {
    return this.stringUtil.normalizar(texto);
  }

  private saudacaoDoDia(): string {
    const hora = new Date().getHours();
    if (hora < 12) return 'Bom dia';
    if (hora < 18) return 'Boa tarde';
    return 'Boa noite';
  }
}

const dataDe = (vaga: AnuncioDeVagas): number => new Date(vaga.publicadoEm).getTime();

// o candidato pode ter uma área (modelo antigo) ou várias (modelo novo)
function areasDoCandidato(candidato: Candidato): string[] {
  const dados = candidato as unknown as { areasDeInteresse?: string[]; areaDeInteresse?: string };
  if (dados.areasDeInteresse?.length) return dados.areasDeInteresse;
  return dados.areaDeInteresse ? [dados.areaDeInteresse] : [];
}
