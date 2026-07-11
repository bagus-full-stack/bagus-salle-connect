import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
  actionLabel?: string;
  actionFn?: () => void;
  progress?: number; // Optional, for progress bars
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  toasts = signal<Toast[]>([]);

  success(title: string, message?: string, duration = 4000) {
    this.addToast({ id: this.generateId(), type: 'success', title, message, duration });
  }

  error(title: string, message?: string, actionLabel?: string, actionFn?: () => void) {
    this.addToast({ id: this.generateId(), type: 'error', title, message, actionLabel, actionFn }); // Error toasts usually don't auto-dismiss
  }

  warning(title: string, message?: string, actionLabel?: string, actionFn?: () => void) {
    this.addToast({ id: this.generateId(), type: 'warning', title, message, actionLabel, actionFn });
  }

  info(title: string, message?: string, duration = 4000) {
    this.addToast({ id: this.generateId(), type: 'info', title, message, duration });
  }

  private addToast(toast: Toast) {
    this.toasts.update(current => [...current, toast]);
  }

  dismiss(id: string) {
    this.toasts.update(current => current.filter(t => t.id !== id));
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2, 9);
  }
}
