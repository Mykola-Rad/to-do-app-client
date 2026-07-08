import { Injectable, signal } from '@angular/core';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

export interface ConfirmRequest extends ConfirmOptions {
  resolve: (confirmed: boolean) => void;
}

@Injectable({ providedIn: 'root' })
export class ConfirmDialogService {
  private readonly requestSignal = signal<ConfirmRequest | null>(null);

  readonly request = this.requestSignal.asReadonly();

  confirm(options: ConfirmOptions): Promise<boolean> {
    if (this.requestSignal()) {
      this.respond(false);
    }

    return new Promise<boolean>((resolve) => {
      this.requestSignal.set({ ...options, resolve });
    });
  }

  respond(confirmed: boolean): void {
    const currentRequest = this.requestSignal();
    this.requestSignal.set(null);
    currentRequest?.resolve(confirmed);
  }
}
