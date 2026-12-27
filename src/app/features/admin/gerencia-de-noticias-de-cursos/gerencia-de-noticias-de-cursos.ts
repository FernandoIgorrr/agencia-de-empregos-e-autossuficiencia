import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NoticiaCursoRequest } from '../../../core/dto/noticia-curso-request-dto';
import { Modalidade, NoticiaCurso } from '../../../core/models/noticia-curso.model';
import { NoticiaCursoService } from '../../../core/services/noticia-curso.service';
import { StringUtil } from '../../../core/services/string.util';
import { ToastService } from '../../../core/services/toast.service';

type ColunaOrdenavel =
  | 'titulo'
  | 'instituicao'
  | 'area'
  | 'cidade'
  | 'modalidade'
  | 'dataLimite'
  | 'publicada';
type Direcao = 'asc' | 'desc';

@Component({
  imports: [DatePipe, ReactiveFormsModule],
  selector: 'app-gerencia-de-noticias-de-cursos',
  styleUrl: './gerencia-de-noticias-de-cursos.scss',
  templateUrl: './gerencia-de-noticias-de-cursos.html',
})
export class GerenciaDeNoticiasDeCursos implements OnInit {
  private readonly noticiaCursoService = inject(NoticiaCursoService);
  private readonly toast = inject(ToastService);
  private readonly stringUtil = inject(StringUtil);
  private readonly fb = inject(FormBuilder);

  readonly modalidades: { valor: Modalidade; rotulo: string }[] = [
    { valor: 'PRESENCIAL', rotulo: 'Presencial' },
    { valor: 'EAD', rotulo: 'EAD' },
    { valor: 'HIBRIDO', rotulo: 'Híbrido' },
  ];

  readonly colunas: { chave: ColunaOrdenavel; rotulo: string }[] = [
    { chave: 'titulo', rotulo: 'Título' },
    { chave: 'instituicao', rotulo: 'Instituição' },
    { chave: 'area', rotulo: 'Área' },
    { chave: 'cidade', rotulo: 'Cidade' },
    { chave: 'modalidade', rotulo: 'Modalidade' },
    { chave: 'dataLimite', rotulo: 'Inscrições até' },
    { chave: 'publicada', rotulo: 'Status' },
  ];

  // ---------- lista ----------
  private readonly cursos = signal<NoticiaCurso[]>([]);
  carregando = signal(false);
  erro = signal(false);
  filtro = signal('');
  ordenarPor = signal<ColunaOrdenavel | null>(null);
  direcao = signal<Direcao>('asc');

  totalDeCursos = computed(() => this.cursos().length);
  cursosFiltrados = computed(() => this.ordenar(this.filtrar(this.cursos())));

  // ---------- ações por linha ----------
  visualizandoId = signal<NoticiaCurso['id'] | null>(null);
  confirmandoExclusaoId = signal<NoticiaCurso['id'] | null>(null);
  alterandoId = signal<NoticiaCurso['id'] | null>(null);

  // ---------- formulário ----------
  formAberto = signal(false);
  editandoId = signal<NoticiaCurso['id'] | null>(null);
  salvando = signal(false);

  form = this.fb.nonNullable.group({
    titulo: ['', [Validators.required, Validators.maxLength(200)]],
    resumo: ['', [Validators.required, Validators.maxLength(500)]],
    conteudo: ['', [Validators.required]],
    instituicao: ['', [Validators.required, Validators.maxLength(150)]],
    area: ['', [Validators.required, Validators.maxLength(80)]],
    cidade: ['', [Validators.maxLength(100)]],
    modalidade: ['PRESENCIAL' as Modalidade, [Validators.required]],
    linkInscricao: [
      '',
      [Validators.required, Validators.maxLength(500), Validators.pattern(/^https?:\/\/.+/)],
    ],
    //imagemUrl: ['', [Validators.maxLength(500), Validators.pattern(/^(https?:\/\/.+)?$/)]],
    dataLimite: [''],
    publicada: [false],
  });

  ngOnInit(): void {
    this.carregar();
  }

  // ================= LISTA =================

  carregar(): void {
    this.carregando.set(true);
    this.erro.set(false);

    // Carrega até 200 notícias de uma vez; busca e ordenação são feitas aqui no front.
    this.noticiaCursoService.listarTodas(0, 200).subscribe({
      next: (pagina) => {
        this.cursos.set(pagina.content);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set(true);
        this.carregando.set(false);
        this.toast.erro('Erro ao carregar as notícias de cursos.');
      },
    });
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

  rotuloDaModalidade(modalidade: Modalidade): string {
    return this.modalidades.find((m) => m.valor === modalidade)?.rotulo ?? modalidade;
  }

  private filtrar(lista: NoticiaCurso[]): NoticiaCurso[] {
    const termos = this.stringUtil.normalizar(this.filtro()).split(' ').filter(Boolean);
    if (termos.length === 0) return lista;

    return lista.filter((curso) => {
      const texto = this.stringUtil.normalizar(textoBuscavel(curso));
      return termos.every((termo) => texto.includes(termo));
    });
  }

  private ordenar(lista: NoticiaCurso[]): NoticiaCurso[] {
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

  // ================= VER =================

  alternarVisualizacao(id: NoticiaCurso['id']): void {
    this.visualizandoId.update((atual) => (atual === id ? null : id));
  }

  // ================= FORMULÁRIO =================

  abrirNovo(): void {
    this.editandoId.set(null);
    this.form.reset({
      titulo: '',
      resumo: '',
      conteudo: '',
      instituicao: '',
      area: '',
      cidade: '',
      modalidade: 'PRESENCIAL',
      linkInscricao: '',
      //imagemUrl: '',
      dataLimite: '',
      publicada: false,
    });
    this.formAberto.set(true);
    this.rolarParaOTopo();
  }

  abrirEdicao(curso: NoticiaCurso): void {
    this.editandoId.set(curso.id);
    this.form.reset({
      titulo: curso.titulo,
      resumo: curso.resumo,
      conteudo: curso.conteudo,
      instituicao: curso.instituicao,
      area: curso.area,
      cidade: curso.cidade ?? '',
      modalidade: curso.modalidade,
      linkInscricao: curso.linkInscricao,
      //imagemUrl: curso.imagemUrl ?? '',
      dataLimite: curso.dataLimite ?? '',
      publicada: curso.publicada,
    });
    this.formAberto.set(true);
    this.rolarParaOTopo();
  }

  cancelarFormulario(): void {
    this.formAberto.set(false);
    this.editandoId.set(null);
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    const dados: NoticiaCursoRequest = {
      titulo: v.titulo.trim(),
      resumo: v.resumo.trim(),
      conteudo: v.conteudo.trim(),
      instituicao: v.instituicao.trim(),
      area: v.area.trim(),
      cidade: v.cidade.trim() || null,
      modalidade: v.modalidade,
      linkInscricao: v.linkInscricao.trim(),
      //imagemUrl: v.imagemUrl.trim() || null,
      dataLimite: v.dataLimite || null,
      publicada: v.publicada,
    };

    const id = this.editandoId();
    this.salvando.set(true);

    const requisicao = id
      ? this.noticiaCursoService.atualizar(id, dados)
      : this.noticiaCursoService.criar(dados);

    requisicao.subscribe({
      next: (salvo) => {
        this.cursos.update((lista) =>
          id ? lista.map((c) => (c.id === salvo.id ? salvo : c)) : [salvo, ...lista],
        );
        this.salvando.set(false);
        this.toast.sucesso(id ? 'Notícia atualizada com sucesso!' : 'Notícia cadastrada com sucesso!');
        this.cancelarFormulario();
      },
      error: () => {
        this.salvando.set(false);
        this.toast.erro('Não foi possível salvar a notícia. Confira os campos e tente novamente.');
      },
    });
  }

  mensagemDeErro(nome: string): string | null {
    const controle = this.form.get(nome);
    if (!controle || !controle.touched || !controle.errors) return null;
    if (controle.hasError('required')) return 'Campo obrigatório.';
    if (controle.hasError('maxlength')) {
      return `Máximo de ${controle.errors['maxlength'].requiredLength} caracteres.`;
    }
    if (controle.hasError('pattern')) return 'O link deve começar com http:// ou https://';
    return 'Valor inválido.';
  }

  // ================= PUBLICAR / DESPUBLICAR =================

  alternarPublicacao(curso: NoticiaCurso): void {
    this.alterandoId.set(curso.id);

    this.noticiaCursoService
      .atualizar(curso.id, paraRequest(curso, !curso.publicada))
      .subscribe({
        next: (atualizado) => {
          this.cursos.update((lista) => lista.map((c) => (c.id === atualizado.id ? atualizado : c)));
          this.alterandoId.set(null);
          this.toast.sucesso(
            atualizado.publicada ? 'Notícia publicada com sucesso!' : 'Notícia voltou para rascunho.',
          );
        },
        error: () => {
          this.alterandoId.set(null);
          this.toast.erro('Erro ao alterar a publicação.');
        },
      });
  }

  // ================= EXCLUIR =================

  pedirConfirmacao(curso: NoticiaCurso): void {
    this.confirmandoExclusaoId.set(curso.id);
  }

  cancelarConfirmacao(): void {
    this.confirmandoExclusaoId.set(null);
  }

  confirmarExclusao(curso: NoticiaCurso): void {
    this.confirmandoExclusaoId.set(null);

    this.noticiaCursoService.excluir(curso.id).subscribe({
      next: () => {
        this.cursos.update((lista) => lista.filter((c) => c.id !== curso.id));
        if (this.editandoId() === curso.id) this.cancelarFormulario();
        this.toast.sucesso('Notícia excluída com sucesso!');
      },
      error: () => this.toast.erro('Erro ao excluir a notícia.'),
    });
  }

  private rolarParaOTopo(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function statusDoCurso(c: NoticiaCurso): string {
  return c.publicada ? 'Publicada' : 'Rascunho';
}

function valorDeOrdenacao(c: NoticiaCurso, coluna: ColunaOrdenavel): string {
  if (coluna === 'publicada') return statusDoCurso(c);
  return String(c[coluna] ?? '');
}

function textoBuscavel(c: NoticiaCurso): string {
  return [c.titulo, c.instituicao, c.area, c.cidade ?? '', c.modalidade, statusDoCurso(c)].join(' ');
}

// O PUT do back exige o corpo completo, então remontamos tudo trocando só a publicação.
function paraRequest(c: NoticiaCurso, publicada: boolean): NoticiaCursoRequest {
  return {
    titulo: c.titulo,
    resumo: c.resumo,
    conteudo: c.conteudo,
    instituicao: c.instituicao,
    area: c.area,
    cidade: c.cidade,
    modalidade: c.modalidade,
    linkInscricao: c.linkInscricao,
    //imagemUrl: c.imagemUrl,
    dataLimite: c.dataLimite,
    publicada,
  };
}
