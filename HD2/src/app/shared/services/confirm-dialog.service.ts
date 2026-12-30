import { Injectable, signal } from '@angular/core';

/** Options for an in-app confirmation dialog (replaces the browser's confirm()). */
export interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  /** Red confirm button, for deleting things. */
  danger?: boolean;
}

interface PendingConfirm extends ConfirmOptions {
  resolve: (confirmed: boolean) => void;
}

@Injectable({ providedIn: 'root' })
export class ConfirmDialogService {
  readonly current = signal<PendingConfirm | null>(null);

  /** Opens the dialog and resolves true on confirm, false on cancel / Esc / backdrop. */
  confirm(options: ConfirmOptions): Promise<boolean> {
    // If a dialog is already open, cancel it first.
    this.current()?.resolve(false);
    return new Promise<boolean>(resolve => this.current.set({ ...options, resolve }));
  }

  /** Called by the dialog component. */
  close(confirmed: boolean): void {
    const pending = this.current();
    if (!pending) return;
    this.current.set(null);
    pending.resolve(confirmed);
  }
}
