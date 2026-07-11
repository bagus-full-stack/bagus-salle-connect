import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ErrorService {
  errorContext = signal<'CHECKOUT'|'UPLOAD'|'GENERIC'>('GENERIC');
  errorId = signal<string>('');
  
  setContext(url: string, method: string) {
    if (url.includes('/reservations') && method === 'POST') {
      this.errorContext.set('CHECKOUT');
    } else if (url.includes('/billing/cheque-upload')) {
      this.errorContext.set('UPLOAD');
    } else {
      this.errorContext.set('GENERIC');
    }
    
    const randomChars = Math.random().toString(36).substring(2, 6).toUpperCase();
    const dateStr = new Date().toISOString().split('T')[0].replace(/-/g, '');
    this.errorId.set(`ERR-${dateStr}-${randomChars}`);
  }
}
