import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AnuncioDeVagas } from '../models/anuncio-de-vagas.model';

import { environment } from '../../../environments/environment'; // Ajuste conforme seu projeto
import { CandidaturaParaListarDTO } from '../dto/candidatura-para-listar-dto';
import { ResumoDeCandidaturas } from '../dto/resumo-de-candidaturas-dto';

@Injectable({
  providedIn: 'root',
})
export class CandidaturaRepository {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/candidatura`;

  cadastrar(anuncioId: AnuncioDeVagas['id'], curriculo: File): Observable<void> {
    const formData = new FormData();
    formData.append('anuncioId', String(anuncioId));
    formData.append('curriculo', curriculo);

    return this.http.post<void>(`${this.apiUrl}/cadastrar`, formData);
  }

  listarMinhas(): Observable<AnuncioDeVagas['id'][]> {
    return this.http.get<AnuncioDeVagas['id'][]>(`${this.apiUrl}/minhas`);
  }
  listarMinhasAbertas(): Observable<AnuncioDeVagas['id'][]> {
    return this.http.get<AnuncioDeVagas['id'][]>(`${this.apiUrl}/minhas/abertas`);
  }

  listarPorAnuncio(anuncioId: AnuncioDeVagas['id']): Observable<CandidaturaParaListarDTO[]> {
    return this.http.get<CandidaturaParaListarDTO[]>(
      `${this.apiUrl}/listar-por-anuncio/${anuncioId}`,
    );
  }

  cancelar(anuncioId: AnuncioDeVagas['id']): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/minhas/${anuncioId}`);
  }

  baixarCurriculo(candidaturaId: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${candidaturaId}/curriculo`, { responseType: 'blob' });
  }

  baixarTodosOsCurriculos(anuncioId: AnuncioDeVagas['id']): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/listar-por-anuncio/${anuncioId}/curriculos/zip`, {
      responseType: 'blob',
    });
  }

  resumo(): Observable<ResumoDeCandidaturas> {
    return this.http.get<ResumoDeCandidaturas>(`${this.apiUrl}/resumo`);
  }
}
