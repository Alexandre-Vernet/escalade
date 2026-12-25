import { Injectable, signal } from '@angular/core';

export const CONFIRMATION_DURATION_MS = 2500;

/** Message de confirmation éphémère (toast), affiché par la page qui l'a demandé. */
@Injectable({ providedIn: 'root' })
export class ConfirmationService {
  private readonly current = signal<string | null>(null);
  private timer: ReturnType<typeof setTimeout> | undefined;

  readonly message = this.current.asReadonly();

  show(message: string): void {
    clearTimeout(this.timer);
    this.current.set(message);
    this.timer = setTimeout(() => this.current.set(null), CONFIRMATION_DURATION_MS);
  }
}
