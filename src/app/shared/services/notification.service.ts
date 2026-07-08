import { Injectable, signal } from '@angular/core';

export type NotificationVariant = 'error' | 'success' | 'info';

export interface AppNotification {
  id: number;
  message: string;
  variant: NotificationVariant;
}

const AUTO_DISMISS_MS = 5000;

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private nextId = 0;
  private readonly notificationsSignal = signal<AppNotification[]>([]);
  private readonly timeoutsMap = new Map<number, any>();

  readonly notifications = this.notificationsSignal.asReadonly();

  error(message: string): void {
    this.push(message, 'error');
  }

  success(message: string): void {
    this.push(message, 'success');
  }

  info(message: string): void {
    this.push(message, 'info');
  }

  dismiss(id: number): void {
    this.notificationsSignal.update((list) => list.filter((n) => n.id !== id));

    if (this.timeoutsMap.has(id)) {
      clearTimeout(this.timeoutsMap.get(id));
      this.timeoutsMap.delete(id);
    }
  }

  private push(message: string, variant: NotificationVariant): void {
    const id = ++this.nextId;
    this.notificationsSignal.update((list) => [
      ...list,
      { id, message, variant },
    ]);

    const timeoutId = setTimeout(() => this.dismiss(id), AUTO_DISMISS_MS);
    this.timeoutsMap.set(id, timeoutId);
  }
}
