// core/services/toast.service.ts
import { Injectable, signal } from '@angular/core';

export interface Toast {
  mensagem: string;
  tipo: 'sucesso' | 'erro';
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly atual = signal<Toast | null>(null);
  private timeoutId?: ReturnType<typeof setTimeout>;

  sucesso(mensagem: string, ms = 3000) {
    this.mostrar({ mensagem, tipo: 'sucesso' }, ms);
  }

  erro(mensagem: string, ms = 3000) {
    this.mostrar({ mensagem, tipo: 'erro' }, ms);
  }

  private mostrar(toast: Toast, ms: number) {
    clearTimeout(this.timeoutId);
    this.atual.set(toast);
    this.timeoutId = setTimeout(() => this.atual.set(null), ms);
  }
}