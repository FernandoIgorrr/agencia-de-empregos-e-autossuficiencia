// src/app/features/candidatos/repositories/candidato.repository.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment'; // Ajuste conforme seu projeto
import { RedefinicaoTipo } from '../enums/redefinicao-tipo';

@Injectable({
  providedIn: 'root',
})
export class UsuarioRepository {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/usuario`;

  solicitarRedefinicao(email: string, redefinicao: RedefinicaoTipo): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/solicitar-redefinicao`, { email, redefinicao });
  }

  solicitarRedefinicaoDeEmail(): Observable<void> {
    // sem corpo: o back sabe quem é pelo token de login
    return this.http.post<void>(`${environment.apiUrl}/usuario/solicitar-redefinicao-de-email`, {});
  }

  validarLinkDeRedefinicao(token: string): Observable<void> {
    return this.http.get<void>(`${this.apiUrl}/redefinir/validar`, { params: { token } });
  }

  redefinirSenha(token: string, novaSenha: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/redefinir-senha`, { token, novoDado: novaSenha });
  }
  redefinirEmail(token: string, novoEmail: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/redefinir-email`, { token, novoDado: novoEmail });
  }
}
