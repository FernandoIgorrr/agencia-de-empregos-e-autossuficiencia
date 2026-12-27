import { inject, Service } from '@angular/core';
import { NoticiaCursoRepository } from '../repository/noticia-curso-repository';
import { NoticiaCurso } from '../models/noticia-curso.model';
import { NoticiaCursoRequest } from '../dto/noticia-curso-request-dto';
import { FiltroDeCursos } from '../dto/filtro-de-curso-dto';

@Service()
export class NoticiaCursoService {
  repository = inject(NoticiaCursoRepository);

  listar(filtro: FiltroDeCursos) {
    return this.repository.listar({ ...filtro, pagina: filtro.pagina, tamanho: filtro.tamanho });
  }

  buscarPorId(id: NoticiaCurso['id']) {
    return this.repository.buscarPorId(id);
  }

  // ---------- admin ----------

  listarTodas(pagina = 0, tamanho = 20) {
    return this.repository.listarTodas(pagina, tamanho);
  }

  criar(dados: NoticiaCursoRequest) {
    return this.repository.criar(dados);
  }

  atualizar(id: NoticiaCurso['id'], dados: NoticiaCursoRequest) {
    return this.repository.atualizar(id, dados);
  }

  excluir(id: NoticiaCurso['id']){
    return this.repository.excluir(id);
  }
}
