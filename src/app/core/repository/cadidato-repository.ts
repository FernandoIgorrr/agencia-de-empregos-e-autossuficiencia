// src/app/features/candidatos/repositories/candidato.repository.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CandidatoCadastroDTO } from '../dto/candidato-cadastro-dto';
import { CandidatoAtualizarDTO } from '../dto/candidato-atualizar-dto';
import { AlterarSenhaDTO } from '../dto/alterar-senha-dto';
import { Candidato } from '../models/candidato.model';
import { environment } from '../../../environments/environment'; // Ajuste conforme seu projeto
import { CandidatoAtualizarPorUsuarioIdDTO } from '../dto/candidato-atualizar-por-usuario-id-dto';

@Injectable({
  providedIn: 'root',
})
export class CandidatoRepository {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/candidatos`;

  listar(): Observable<Candidato[]> {
    return this.http.get<Candidato[]>(`${this.apiUrl}/lista`);
  }

  cadastrar(candidato: Omit<CandidatoCadastroDTO, 'id'>): Observable<CandidatoCadastroDTO> {
    return this.http.post<CandidatoCadastroDTO>(`${this.apiUrl}/cadastrar`, candidato);
  }

  buscarMeusDados(): Observable<Candidato> {
    return this.http.get<Candidato>(`${this.apiUrl}/me`);
  }

  buscarPorId(id: Candidato['usuarioId']): Observable<Candidato> {
    return this.http.get<Candidato>(`${this.apiUrl}/${id}`);
  }

  atualizarMeusDados(dto: CandidatoAtualizarDTO): Observable<Candidato> {
    return this.http.put<Candidato>(`${this.apiUrl}/me`, dto);
  }

  atualizarPorUsuarioId(dto: CandidatoAtualizarPorUsuarioIdDTO){
    return this.http.put<Candidato>(`${this.apiUrl}/atualizar-por-usuario-id`, dto);
  }

  alterarSenha(dto: AlterarSenhaDTO): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/me/senha`, dto);
  }

  alternarAtivo(id: Candidato['usuarioId']): Observable<Candidato> {
    return this.http.patch<Candidato>(`${this.apiUrl}/${id}/ativo`, null);
  }

  /*   recuperarSenha(email: string): Observable<void> {
    const params = new HttpParams().set('email', email);
    return this.http.post<void>(`${this.apiUrl}/recuperar-senha`, null, { params });
  } */
}
