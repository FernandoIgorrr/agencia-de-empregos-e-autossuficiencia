import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CandidatoService } from '../../../core/services/candidato.service';
import { Candidato } from '../../../core/models/candidato.model';
import { ToastService } from '../../../core/services/toast.service';
import { StringUtil } from '../../../core/services/string.util';
import { ActivatedRoute, Router } from '@angular/router';
import { Auth } from '../../../core/auth/auth';

type ColunaOrdenavel = 'nome' | 'email' | 'cpf' | 'telefone' | 'cidade' | 'areasDeInteresse' | 'ativo';
type Direcao = 'asc' | 'desc';

@Component({
  imports: [],
  selector: 'app-gerencia-de-candidatos',
  styleUrl: './gerencia-de-candidatos.scss',
  templateUrl: './gerencia-de-candidatos.html',
})
export class GerenciaDeCandidatos implements OnInit {
  candidatoService = inject(CandidatoService);
  private readonly toast = inject(ToastService);
  auth = inject(Auth);
  filtro = signal('');
  private readonly stringUtil = inject(StringUtil);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  confirmandoId = signal<Candidato['usuarioId'] | null>(null);

  // colunas da tabela: chave do model + rótulo do cabeçalho
  readonly colunas: { chave: ColunaOrdenavel; rotulo: string }[] = [
    { chave: 'nome', rotulo: 'Nome' },
    { chave: 'email', rotulo: 'E-mail' },
    { chave: 'cpf', rotulo: 'CPF' },
    { chave: 'telefone', rotulo: 'Telefone' },
    { chave: 'cidade', rotulo: 'Cidade' },
    { chave: 'areasDeInteresse', rotulo: 'Áreas de interesse' },
    { chave: 'ativo', rotulo: 'Conta' },
  ];

  pedirConfirmacao(candidato: Candidato): void {
    this.confirmandoId.set(candidato.usuarioId);
  }

  cancelarConfirmacao(): void {
    this.confirmandoId.set(null);
  }

  confirmarBanimento(candidato: Candidato): void {
    this.confirmandoId.set(null);
    this.alternarAtivacaoDaConta(candidato);
  }


  // estado da ordenação (null = ordem original da API)
  ordenarPor = signal<ColunaOrdenavel | null>(null);
  direcao = signal<Direcao>('asc');

  // lista como veio da API, sem filtro nem ordenação
  private readonly candidatos = signal<Candidato[]>([]);

  totalDeCandidatos = computed(() => this.candidatos().length);

  // filtra primeiro, depois ordena
  candidatosFiltrados = computed(() => this.ordenar(this.filtrar(this.candidatos())));

  ngOnInit(): void {
    this.listarCandidatos();
  }

  alternarOrdenacao(coluna: ColunaOrdenavel): void {
    if (this.ordenarPor() === coluna) {
      this.direcao.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      this.ordenarPor.set(coluna);
      this.direcao.set('asc');
    }
  }

  ariaSort(coluna: ColunaOrdenavel): 'ascending' | 'descending' | 'none' {
    if (this.ordenarPor() !== coluna) return 'none';
    return this.direcao() === 'asc' ? 'ascending' : 'descending';
  }

  private listarCandidatos(): void {
    this.candidatoService.listar().subscribe({
      next: (candidatos) => this.candidatos.set(candidatos),
      error: () => this.toast.erro('Erro ao carregar a lista de candidatos.'),
    });
  }

  private filtrar(lista: Candidato[]): Candidato[] {
    const termos = this.stringUtil.normalizar(this.filtro()).split(' ').filter(Boolean);
    if (termos.length === 0) return lista;

    return lista.filter((candidato) => {
      const texto = this.stringUtil.normalizar(textoBuscavel(candidato));
      return termos.every((termo) => texto.includes(termo));
    });
  }

    private ordenar(lista: Candidato[]): Candidato[] {
    const coluna = this.ordenarPor();
    if (!coluna) return lista;

    const fator = this.direcao() === 'asc' ? 1 : -1;

    return [...lista].sort(
      (a, b) =>
        fator *
        valorDeOrdenacao(a, coluna).localeCompare(valorDeOrdenacao(b, coluna), 'pt-BR', {
          sensitivity: 'base',
          numeric: true,
        }),
    );
  }

  editarCandidato(candidato: Candidato): void {
    void this.router.navigate(['/admin/candidato', candidato.usuarioId]);
  }

  alternarAtivacaoDaConta(candidato: Candidato): void {
    this.candidatoService.alternarAtivo(candidato.usuarioId).subscribe({
      next: (atualizado) => {
        this.candidatos.update((lista) =>
          lista.map((c) => (c.id === atualizado.id ? atualizado : c)),
        );
        this.toast.sucesso(
          atualizado.ativo ? 'Conta ativada com sucesso!' : 'Conta desativada com sucesso!',
        );
      },
      error: () => this.toast.erro('Erro ao alterar o status da conta.'),
    });
  }
}

function statusDaConta(c: Candidato): string {
  return c.ativo ? 'Ativa' : 'Banida';
}

function valorDeOrdenacao(c: Candidato, coluna: ColunaOrdenavel): string {
  if (coluna === 'ativo') return statusDaConta(c);
  return String(c[coluna] ?? '');
}

function textoBuscavel(a: Candidato): string {
  return [a.nome, a.email, a.cpf, a.telefone, a.cidade, a.areasDeInteresse.join(', '), statusDaConta(a)].join(' ');
}
