import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { jwtDecode } from 'jwt-decode';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export type Role = 'ADMINISTRADOR' | 'WEBMASTER' | 'CANDIDATO';

export interface LoginRequest {
  login: string;
  senha: string;
}

// O back só precisa devolver o token: nome e role vêm de dentro dele.
export interface LoginResponse {
  token: string;
}

// Claims que o back coloca no JWT (sub = e-mail)
interface TokenPayload {
  sub: string;
  nome?: string;
  role?: string;
  exp?: number;
}

const TOKEN_KEY = 'auth_token';
const ROLES: readonly Role[] = ['ADMINISTRADOR', 'WEBMASTER', 'CANDIDATO'];
const MAX_TIMEOUT = 2_147_483_647; // maior valor aceito pelo setTimeout

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private http = inject(HttpClient);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private temporizador: ReturnType<typeof setTimeout> | null = null;

  // O token é a única fonte de verdade: role e nome são lidos de dentro dele.
  // No servidor (SSR) não existe localStorage, então começa sempre null por lá.
  private tokenSignal = signal<string | null>(null);

  private payload = computed<TokenPayload | null>(() => {
    const token = this.tokenSignal();
    return token ? this.lerPayload(token) : null;
  });

  readonly isLoggedIn = computed(() => this.payload() !== null);

  readonly role = computed<Role | null>(() => {
    const valor = this.payload()?.role;
    return ROLES.find((r) => r === valor) ?? null;
  });

  readonly getNome = computed(() => this.payload()?.nome ?? null);

  readonly isWebmaster = computed(() => this.role() === 'WEBMASTER');

  // Webmaster também vê as telas de admin (no back ele herda ROLE_ADMIN).
  // Se o webmaster for um perfil separado, troque por: this.role() === 'ADMINISTRADOR'.
  readonly isAdmin = computed(() => this.role() === 'ADMINISTRADOR' || this.role() === 'WEBMASTER');

  readonly isUser = computed(() => this.role() === 'CANDIDATO');

  constructor() {
    if (!this.isBrowser) return;

    // Remove as chaves antigas, que não são mais usadas
    localStorage.removeItem('role');
    localStorage.removeItem('nome');

    const salvo = localStorage.getItem(TOKEN_KEY);
    if (!salvo) return;

    if (this.lerPayload(salvo)) {
      this.tokenSignal.set(salvo);
      this.agendarExpiracao(salvo);
    } else {
      // token inválido ou já vencido
      localStorage.removeItem(TOKEN_KEY);
    }
  }

  getToken(): string | null {
    return this.isLoggedIn() ? this.tokenSignal() : null;
  }

  // Chamado após o login
  salvarToken(token: string): void {
    if (!this.lerPayload(token)) {
      this.logout();
      return;
    }

    if (this.isBrowser) {
      localStorage.setItem(TOKEN_KEY, token);
    }
    this.tokenSignal.set(token);
    this.agendarExpiracao(token);
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${environment.apiUrl}/auth/login`, credentials)
      .pipe(tap((response) => this.salvarToken(response.token)));
  }

  logout(): void {
    this.cancelarTemporizador();
    if (this.isBrowser) {
      localStorage.removeItem(TOKEN_KEY);
    }
    this.tokenSignal.set(null);
  }

  // Decodifica sem chave (o payload é público) e descarta token inválido ou vencido.
  // Quem valida a assinatura é o back, a cada requisição.
  private lerPayload(token: string): TokenPayload | null {
    try {
      const payload = jwtDecode<TokenPayload>(token);
      if (!payload.exp || payload.exp * 1000 <= Date.now()) return null;
      return payload;
    } catch {
      return null;
    }
  }

  // Desloga sozinho quando o token vence, em vez de esperar um 401
  private agendarExpiracao(token: string): void {
    this.cancelarTemporizador();
    if (!this.isBrowser) return;

    const exp = this.lerPayload(token)?.exp;
    if (!exp) return;

    const ms = Math.min(exp * 1000 - Date.now(), MAX_TIMEOUT);
    this.temporizador = setTimeout(() => this.logout(), ms);
  }

  private cancelarTemporizador(): void {
    if (this.temporizador !== null) {
      clearTimeout(this.temporizador);
      this.temporizador = null;
    }
  }
}
