import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface LoginRequest {
  login: string;
  senha: string;
}

export interface LoginResponse {
  token: string;
  role: 'ADMINISTRADOR' | 'CANDIDATO';
  nome: string;
}

const TOKEN_KEY = 'auth_token';
const ROLE = 'role';
const NOME = 'nome';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);

  // No servidor (SSR) não existe localStorage, então começa sempre null por lá
  private tokenSignal = signal<string | null>(
    this.isBrowser ? localStorage.getItem(TOKEN_KEY) : null
  );

    private roleSignal = signal<string | null>(
    this.isBrowser ? localStorage.getItem(ROLE) : null
  );

  private nomeSignal = signal<string | null>(
    this.isBrowser ? localStorage.getItem(NOME) : null
  );


  readonly isLoggedIn = computed(() => this.tokenSignal() !== null);
  readonly isAdmin = computed(() => this.roleSignal() === 'ADMINISTRADOR');
  readonly isUser = computed(() => this.roleSignal() === 'CANDIDATO');
  readonly getNome = computed(() => this.nomeSignal());

  getToken(): string | null {
    return this.tokenSignal();
  }

  // Você chamaria isso após o login na tela de autenticação
  salvarToken(token: string,role: string,nome: string): void {
    if (this.isBrowser) {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(ROLE, role);
      localStorage.setItem(NOME, nome);
    }
    this.tokenSignal.set(token);
    this.roleSignal.set(role);
    this.nomeSignal.set(nome);
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    // Endpoint ainda não existe no backend — criar quando o login com JWT estiver pronto
    return this.http
      .post<LoginResponse>(`${environment.apiUrl}/auth/login`, credentials)
      .pipe(tap((response) => this.salvarToken(response.token,response.role,response.nome)));
  }

  logout(): void {
    if (this.isBrowser) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(ROLE);
      localStorage.removeItem(NOME);
    }
    this.tokenSignal.set(null);
    this.roleSignal.set(null);
    this.nomeSignal.set(null);
  }
}
