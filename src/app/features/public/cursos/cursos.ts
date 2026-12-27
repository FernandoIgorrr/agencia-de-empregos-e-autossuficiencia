import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Modalidade, NoticiaCurso } from '../../../core/models/noticia-curso.model';
import { Pagina } from '../../../core/models/pagina.model';
import { NoticiaCursoService } from '../../../core/services/noticia-curso.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  imports: [DatePipe],
  selector: 'app-cursos',
  styleUrl: './cursos.scss',
  templateUrl: './cursos.html',
})
export class Cursos implements OnInit {
  private readonly noticiaCursoService = inject(NoticiaCursoService);
  private readonly toast = inject(ToastService);

  private readonly tamanhoDaPagina = 9;

  readonly modalidades: Record<Modalidade, string> = {
    PRESENCIAL: 'Presencial',
    EAD: 'EAD',
    HIBRIDO: 'Híbrido',
  };

  // estado da tela
  carregando = signal(false);
  erro = signal(false);
  pagina = signal<Pagina<NoticiaCurso> | null>(null);
  expandidoId = signal<NoticiaCurso['id'] | null>(null);

  // filtros
  busca = signal('');
  area = signal('');
  cidade = signal('');
  numeroDaPagina = signal(0);

  cursos = computed(() => this.pagina()?.content ?? []);
  totalDeCursos = computed(() => this.pagina()?.totalElements ?? 0);
  totalDePaginas = computed(() => this.pagina()?.totalPages ?? 0);
  paginas = computed(() => Array.from({ length: this.totalDePaginas() }, (_, i) => i));
  temFiltro = computed(() => !!(this.busca().trim() || this.area().trim() || this.cidade().trim()));

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.erro.set(false);

    this.noticiaCursoService
      .listar({
        busca: this.busca(),
        area: this.area(),
        cidade: this.cidade(),
        pagina: this.numeroDaPagina(),
        tamanho: this.tamanhoDaPagina,
      })
      .subscribe({
        next: (pagina) => {
          this.pagina.set(pagina);
          this.carregando.set(false);
        },
        error: () => {
          this.erro.set(true);
          this.carregando.set(false);
          this.toast.erro('Erro ao carregar os cursos.');
        },
      });
  }

  pesquisar(): void {
    this.numeroDaPagina.set(0);
    this.carregar();
  }

  limparFiltros(): void {
    this.busca.set('');
    this.area.set('');
    this.cidade.set('');
    this.pesquisar();
  }

  irParaPagina(numero: number): void {
    if (numero < 0 || numero >= this.totalDePaginas() || numero === this.numeroDaPagina()) return;
    this.numeroDaPagina.set(numero);
    this.carregar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  alternarExpandido(id: NoticiaCurso['id']): void {
    this.expandidoId.update((atual) => (atual === id ? null : id));
  }

  // true se a data limite já passou (compara strings yyyy-MM-dd, sem problema de fuso)
  encerrado(curso: NoticiaCurso): boolean {
    if (!curso.dataLimite) return false;
    const hoje = new Date();
    const hojeIso = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`;
    return curso.dataLimite < hojeIso;
  }
}
