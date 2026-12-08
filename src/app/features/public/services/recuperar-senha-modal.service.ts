import { Service, signal } from '@angular/core';

@Service()
export class RecuperarSenhaModalService {
  readonly isOpen = signal(false);

  open(): void {
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
  }
}
