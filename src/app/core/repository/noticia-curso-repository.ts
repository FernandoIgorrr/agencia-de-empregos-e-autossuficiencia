import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { FiltroDeCursos } from '../dto/filtro-de-curso-dto';
import { NoticiaCursoRequest } from '../dto/noticia-curso-request-dto';
import { NoticiaCurso } from '../models/noticia-curso.model';
import { Pagina } from '../models/pagina.model';

@Injectable({ providedIn: 'root' })
export class NoticiaCursoRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/noticias-cursos`;

  // ---------- público ----------

  listar(filtro: FiltroDeCursos): Observable<Pagina<NoticiaCurso>> {
    let params = new HttpParams().set('page', filtro.pagina).set('size', filtro.tamanho);

    if (filtro.busca?.trim()) params = params.set('busca', filtro.busca.trim());
    if (filtro.area?.trim()) params = params.set('area', filtro.area.trim());
    if (filtro.cidade?.trim()) params = params.set('cidade', filtro.cidade.trim());

    return this.http.get<Pagina<NoticiaCurso>>(this.url, { params });
  }

  buscarPorId(id: NoticiaCurso['id']): Observable<NoticiaCurso> {
    return this.http.get<NoticiaCurso>(`${this.url}/${id}`);
  }

  // ---------- admin ----------

  listarTodas(pagina = 0, tamanho = 20): Observable<Pagina<NoticiaCurso>> {
    const params = new HttpParams().set('page', pagina).set('size', tamanho);
    return this.http.get<Pagina<NoticiaCurso>>(`${this.url}/admin`, { params });
  }

  criar(dados: NoticiaCursoRequest): Observable<NoticiaCurso> {
    return this.http.post<NoticiaCurso>(this.url, dados);
  }

  atualizar(id: NoticiaCurso['id'], dados: NoticiaCursoRequest): Observable<NoticiaCurso> {
    return this.http.put<NoticiaCurso>(`${this.url}/${id}`, dados);
  }

  excluir(id: NoticiaCurso['id']): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
