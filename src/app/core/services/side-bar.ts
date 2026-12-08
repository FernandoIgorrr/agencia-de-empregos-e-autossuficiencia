import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class Sidebar {
  readonly expanded = signal(false);

  toggle(): void {
    this.expanded.update((value) => !value);
  }
}
