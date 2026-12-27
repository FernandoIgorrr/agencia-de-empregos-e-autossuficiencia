import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, effect, inject, OnInit, signal, untracked } from '@angular/core';
import { AnuncioDeVagasCard } from '../../admin/anuncio-de-vagas-card/anuncio-de-vagas-card';
import { CandidaturaForm } from '../candidatura-form/candidatura-form';
import { AuthModal } from '../../../core/auth/auth-modal';
import { AnuncioDeVagasService } from '../../../core/services/anuncio-de-vagas.service';
import { CandidaturaService } from '../../../core/services/candidatura.service';
import { AnuncioDeVagas } from '../../../core/models/anuncio-de-vagas.model';
import { ToastService } from '../../../core/services/toast.service';
import { StringUtil } from '../../../core/services/string.util';
import { Auth } from '../../../core/auth/auth';


@Component({
  imports: [AnuncioDeVagasCard, CandidaturaForm],
  selector: 'app-vagas-publicas',
  styleUrl: './anuncios-de-vagas.scss',
  templateUrl: './anuncios-de-vagas.html',
})
export class AnunciosDeVagas implements OnInit {
  auth = inject(Auth);
  private authModal = inject(AuthModal);
  private anuncioService = inject(AnuncioDeVagasService);
  private candidaturaService = inject(CandidaturaService);
  private toast = inject(ToastService);

  private stringUtil = inject(StringUtil);


  filtro = signal('');

  private ativasCarregadas = signal<AnuncioDeVagas[]>([]);

  // lista já com o filtro de texto aplicado
  vagasAtivas = computed(() => this.filtrar(this.ativasCarregadas()));

  // o que o grid mostra
  anunciosFiltrados = computed(() => this.vagasAtivas());

  carregando = signal(true);

  // vaga cujo formulário de currículo está aberto
  vagaSelecionada = signal<AnuncioDeVagas | null>(null);
  enviando = signal(false);

  // ids das vagas em que o candidato logado já se candidatou
  private idsCandidatados = signal<ReadonlySet<AnuncioDeVagas['id']>>(new Set());

  // id da vaga cuja candidatura está esperando a confirmação do cancelamento
  confirmandoCancelamento = signal<AnuncioDeVagas['id'] | null>(null);
  cancelando = signal(false);

  // vaga em que o usuário clicou antes de estar logado
  private vagaPendente = signal<AnuncioDeVagas | null>(null);


  constructor() {
    // Depois do login, continua de onde parou e abre o formulário da vaga.
    // Se ele fechar o login sem entrar, esquece a vaga pendente.
    effect(() => {
      const logado = this.auth.isLoggedIn();
      const loginAberto = this.authModal.isOpen();
      const pendente = this.vagaPendente();

      if (!pendente) return;

      if (logado) {
        this.vagaPendente.set(null);

        if (this.auth.isAdmin()) {
          this.adminErro();
        } else {
          this.vagaSelecionada.set(pendente);
        }
      } else if (!loginAberto) {
        this.vagaPendente.set(null);
      }
    });

    // Quando o candidato entra, busca as candidaturas dele; quando sai, limpa.
    effect(() => {
      if (this.auth.isUser()) {
        untracked(() => this.carregarMinhasCandidaturas());
      } else {
        this.idsCandidatados.set(new Set());
      }
    });
  }

  ngOnInit(): void {
    this.listarAnunciosDeVagas();
  }

  jaCandidatou(vaga: AnuncioDeVagas): boolean {
    return this.idsCandidatados().has(vaga.id);
  }


  public adminErro() {
    this.toast.erro('Administradores não podem se candidatar a vagas');
  }


  private carregarMinhasCandidaturas(): void {
    this.candidaturaService.listarMinhas().subscribe({
      next: (ids) => this.idsCandidatados.set(new Set(ids)),
      error: () => {
        // sem aviso: a página segue funcionando, e se ele tentar de novo
        // o 409 do envio já corrige o estado do botão
      },
    });
  }

  private marcarComoCandidatado(id: AnuncioDeVagas['id']): void {
    this.idsCandidatados.update((ids) => new Set(ids).add(id));
  }

  private removerCandidatado(id: AnuncioDeVagas['id']): void {
    this.idsCandidatados.update((ids) => {
      const novos = new Set(ids);
      novos.delete(id);
      return novos;
    });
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
    this.anuncioService.listarAtivas().subscribe({
      next: (ativas) => {
        this.ativasCarregadas.set(ativas);
        this.carregando.set(false);
      },
      error: () => {
        this.toast.erro('Erro ao carregar as vagas.');
        this.carregando.set(false);
      },
    });
  }

  candidatar(vaga: AnuncioDeVagas): void {
    if (this.jaCandidatou(vaga)) return;

    if (this.auth.isLoggedIn()) {
      if (this.auth.isAdmin()) {
        this.adminErro();
        return;
      }
      this.vagaSelecionada.set(vaga);
      return;
    }

    // sem login: abre a tela de login e guarda a vaga para depois
    this.vagaPendente.set(vaga);
    this.authModal.open();
  }

  pedirCancelamento(vaga: AnuncioDeVagas): void {
    this.confirmandoCancelamento.set(vaga.id);
  }

  confirmarCancelamento(vaga: AnuncioDeVagas): void {
    this.cancelando.set(true);

    this.candidaturaService.cancelar(vaga.id).subscribe({
      next: () => {
        this.cancelando.set(false);
        this.confirmandoCancelamento.set(null);
        this.removerCandidatado(vaga.id);
        this.toast.sucesso('Candidatura cancelada.');
      },
      error: (erro: HttpErrorResponse) => {
        this.cancelando.set(false);

        if (erro.status === 404) {
          // a candidatura já não existia no servidor: só acerta o card
          this.confirmandoCancelamento.set(null);
          this.removerCandidatado(vaga.id);
          return;
        }

        this.toast.erro('Não foi possível cancelar sua candidatura.');
      },
    });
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
