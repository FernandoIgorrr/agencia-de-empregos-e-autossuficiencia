// src/app/features/candidatos/repositories/candidato.repository.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AnuncioDeVagas } from '../models/anuncio-de-vagas.model';
import { AnuncioDeVagasCadastroDTO } from '../dto/anuncio-de-vagas-cadastro-dto';
import { environment } from '../../../environments/environment'; // Ajuste conforme seu projeto
import { UUID } from 'crypto';

@Injectable({
  providedIn: 'root'
})
export class AnuncioDeVagasRepository {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/anuncios-de-vagas`;

  /**
   * Retorna a lista completa de anúncios de vagas ativas
   */
  listarAtivas(): Observable<AnuncioDeVagas[]> {
    return this.http.get<AnuncioDeVagas[]>(`${this.apiUrl}`);
  }


  /**
   * Retorna a lista completa de anúncio de vagas inativas
   */
  listarInativas(): Observable<AnuncioDeVagas[]> {
    return this.http.get<AnuncioDeVagas[]>(`${(this.apiUrl)}/inativas`)
  }
  /**
   * Retorna a lista completa de anúncio de vagas encerradas
   */
  listarEncerradas(): Observable<AnuncioDeVagas[]> {
    return this.http.get<AnuncioDeVagas[]>(`${(this.apiUrl)}/encerradas`)
  }

  /**
   * Exemplo opcional buscando por ID
   */
  buscarPorId(id: UUID): Observable<AnuncioDeVagas> {
    return this.http.get<AnuncioDeVagas>(`${this.apiUrl}/${id}`);
  }

  filtrarPorArea(area: string): Observable<AnuncioDeVagas[]> {
    const params = new HttpParams().set('area', area);
    return this.http.get<AnuncioDeVagas[]>(this.apiUrl, { params });
  }

  cadastrar(anuncio: Omit<AnuncioDeVagasCadastroDTO, 'id'>): Observable<AnuncioDeVagasCadastroDTO> {
    return this.http.post<AnuncioDeVagasCadastroDTO>(`${this.apiUrl}/cadastrar`, anuncio);
  }

  atualizar(anuncio: AnuncioDeVagasCadastroDTO): Observable<AnuncioDeVagasCadastroDTO> {
    return this.http.put<AnuncioDeVagasCadastroDTO>(`${this.apiUrl}/atualizar`, anuncio);
  }

  desativar(anuncioId: UUID): Observable<void>{
    return this.http.patch<void>(`${this.apiUrl}/${anuncioId}/desativar`,{});
  }
  ativar(anuncioId: UUID): Observable<void>{
    return this.http.patch<void>(`${this.apiUrl}/${anuncioId}/ativar`,{});
  }
  encerrar(anuncioId: UUID): Observable<void>{
    return this.http.patch<void>(`${this.apiUrl}/${anuncioId}/encerrar`,{});
  }
}
