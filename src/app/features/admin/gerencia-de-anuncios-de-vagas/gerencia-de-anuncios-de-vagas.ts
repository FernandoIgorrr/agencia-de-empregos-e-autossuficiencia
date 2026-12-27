import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { AnuncioDeVagasForm } from '../anuncio-de-vagas-form/anuncio-de-vagas-form';
import { AnuncioDeVagasCard } from '../anuncio-de-vagas-card/anuncio-de-vagas-card';
import { AnuncioDeVagasService } from '../../../core/services/anuncio-de-vagas.service';
import { StringUtil } from '../../../core/services/string.util';
import { AnuncioDeVagasCadastroDTO } from '../../../core/dto/anuncio-de-vagas-cadastro-dto';
import { AnuncioDeVagas } from '../../../core/models/anuncio-de-vagas.model';
import { ToastService } from '../../../core/services/toast.service';
import { Auth } from '../../../core/auth/auth';

type Aba = 'ativas' | 'inativas' | 'encerradas';

@Component({
  imports: [AnuncioDeVagasForm, AnuncioDeVagasCard],
  selector: 'app-gerencia-de-anuncios-de-vagas',
  styleUrl: './gerencia-de-anuncios-de-vagas.scss',
  templateUrl: './gerencia-de-anuncios-de-vagas.html',
})
export class GerenciaDeAnunciosDeVagas implements OnInit {
  isModalOpen = false;
  auth = inject(Auth);
  private anuncioService = inject(AnuncioDeVagasService);
  private toast = inject(ToastService);
  private stringUtil = inject(StringUtil);

  aba = signal<Aba>('ativas');
  anuncioEmEdicao = signal<AnuncioDeVagas | null>(null);

  filtro = signal('');

  // listas como vieram da API, sem filtro de texto
  private ativasCarregadas = signal<AnuncioDeVagas[]>([]);
  private inativasCarregadas = signal<AnuncioDeVagas[]>([]);
  private encerradasCarregadas = signal<AnuncioDeVagas[]>([]);

  // listas já com o filtro de texto aplicado
  vagasAtivas = computed(() => this.filtrar(this.ativasCarregadas()));
  vagasInativas = computed(() => this.filtrar(this.inativasCarregadas()));
  vagasEncerradas = computed(() => this.filtrar(this.encerradasCarregadas()));

  // o que o grid mostra, de acordo com a aba selecionada
  anunciosFiltrados = computed(() => {
    const vagasPorAba: Record<Aba, AnuncioDeVagas[]> = {
      ativas: this.vagasAtivas(),
      inativas: this.vagasInativas(),
      encerradas: this.vagasEncerradas(),
    };
    return vagasPorAba[this.aba()];
  });

  // total da aba sem o filtro de texto (usado em "X de Y anúncios")
  totalDaAba = computed(() => {
    const totais: Record<Aba, number> = {
      ativas: this.ativasCarregadas().length,
      inativas: this.inativasCarregadas().length,
      encerradas: this.encerradasCarregadas().length,
    };
    return totais[this.aba()];
  });

  ngOnInit(): void {
    this.listarAnunciosDeVagas();
  }

  editarAnuncio(anuncio: AnuncioDeVagas): void {
    this.anuncioEmEdicao.set(anuncio);
    this.isModalOpen = true;
  }

  fecharModal(): void {
    this.isModalOpen = false;
    this.anuncioEmEdicao.set(null);
  }

  private filtrar(lista: AnuncioDeVagas[]): AnuncioDeVagas[] {
    const termos = this.stringUtil.normalizar(this.filtro()).split(' ').filter(Boolean);
    if (termos.length === 0) return lista;

    return lista.filter((anuncio) => {
      const texto = this.stringUtil.normalizar(textoBuscavel(anuncio));
      return termos.every((termo) => texto.includes(termo));
    });
  }

  private listarAnunciosDeVagas(): void {
    forkJoin({
      ativas: this.anuncioService.listarAtivas(),
      inativas: this.anuncioService.listarInativas(),
      apagadas: this.anuncioService.listarEncerradas(),
    }).subscribe({
      next: ({ ativas, inativas, apagadas }) => {
        this.ativasCarregadas.set(ativas);
        this.inativasCarregadas.set(inativas);
        this.encerradasCarregadas.set(apagadas);
      },
      error: () => this.toast.erro('Erro ao carregar anúncios de vagas.'),
    });
  }

  cadastrarAnuncioDeVagas(anuncio: Omit<AnuncioDeVagasCadastroDTO, 'id'>) {
    this.anuncioService.cadastrar(anuncio).subscribe({
      next: () => {
        // Lógica para lidar com o sucesso do cadastro
        this.toast.sucesso('Vaga(s) cadastrada com sucesso!');
        this.listarAnunciosDeVagas(); // Atualiza a lista de anúncios após o cadastro
      },
      error: () => {
        // Lógica para lidar com erros no cadastro
        this.toast.erro('Erro ao cadastrar anúncio de vagas.');
      },
    });
  }

  atualizarAnuncioDeVagas(anuncio: AnuncioDeVagasCadastroDTO): void {
    this.anuncioService.atualizar(anuncio).subscribe({
      next: () => {
        this.toast.sucesso('Anúncio atualizado com sucesso!');
        this.fecharModal();
        this.listarAnunciosDeVagas();
      },
      error: () => this.toast.erro('Erro ao atualizar anúncio de vagas.'),
    });
  }

  desativarAnuncio(id: AnuncioDeVagas['id']): void {
    this.anuncioService.desativar(id).subscribe({
      next: () => {
        this.toast.sucesso('Vaga desativada com sucesso!');
        this.listarAnunciosDeVagas(); // atualiza as duas abas
      },
      error: () => this.toast.erro('Erro ao desativar a vaga.'),
    });
  }
  ativarAnuncio(id: AnuncioDeVagas['id']): void {
    this.anuncioService.ativar(id).subscribe({
      next: () => {
        this.toast.sucesso('Vaga reativada com sucesso!');
        this.listarAnunciosDeVagas(); // atualiza as duas abas
      },
      error: () => this.toast.erro('Erro ao reativar a vaga.'),
    });
  }
  encerrarAnuncio(id: AnuncioDeVagas['id']): void {
    this.anuncioService.encerrar(id).subscribe({
      next: () => {
        this.toast.sucesso('Vaga encerrada com sucesso!');
        this.listarAnunciosDeVagas(); // atualiza as duas abas
      },
      error: () => this.toast.erro('Erro ao encerrar a vaga.'),
    });
  }
}

function textoBuscavel(a: AnuncioDeVagas): string {
  return [
    a.titulo,
    a.descricao,
    a.area,
    a.cidade,
    a.tipoDeContrato,
    a.empregador,
    a.remoto ? 'remoto' : 'presencial',
    a.salario ? String(a.salario) : 'a combinar',
    String(a.quantidadeDeVagas),
  ].join(' ');
}
