import { Injectable, signal, inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  sessionExpired = signal(false);
  
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  storeLastUrl(url: string) {
    localStorage.setItem('lastUrl', url);
  }

  getLastUrl(): string {
    return localStorage.getItem('lastUrl') || '/mon-espace';
  }

  register(data: any): Observable<{success: boolean}> {
    // Simuler un appel réseau
    return new Observable<{success: boolean}>(subscriber => {
      setTimeout(() => {
        if (data.email === 'existe@test.com') {
          subscriber.error({ status: 409 });
        } else {
          subscriber.next({ success: true });
          subscriber.complete();
        }
      }, 1000);
    });
  }

  login(credentials: any): Observable<{ token: string, user: any }> {
    return this.http.post<{ token: string, user: any }>('/auth/login', credentials).pipe(
      catchError((err: HttpErrorResponse) => {
        switch (err.status) {
          case 401: return throwError(() => ({ type: 'INVALID_CREDENTIALS' }));
          case 403:
            const msg = err.error?.message || '';
            if (msg.includes('bloqué')) return throwError(() => ({ type: 'ACCOUNT_BLOCKED' }));
            if (msg.includes('email')) return throwError(() => ({ type: 'EMAIL_NOT_VERIFIED' }));
            return throwError(() => ({ type: 'FORBIDDEN' }));
          default: return throwError(() => ({ type: 'SERVER_ERROR' }));
        }
      })
    );
  }

  verifyEmail(code: string, email?: string): Observable<{success: boolean}> {
    return new Observable(subscriber => {
      setTimeout(() => {
        if (code === '000000') {
          subscriber.error({ status: 400, error: { message: 'Code incorrect' } });
        } else {
          subscriber.next({ success: true });
          subscriber.complete();
        }
      }, 1000);
    });
  }

  resendVerification(email: string): Observable<{success: boolean}> {
    return new Observable(subscriber => {
      setTimeout(() => {
        subscriber.next({ success: true });
        subscriber.complete();
      }, 1000);
    });
  }

  forgotPassword(email: string): Observable<{success: boolean}> {
    return new Observable(subscriber => {
      setTimeout(() => {
        if (email === 'rate@limit.com') {
          subscriber.error({ status: 429 });
        } else {
          subscriber.next({ success: true });
          subscriber.complete();
        }
      }, 1000);
    });
  }

  validateResetToken(token: string): Observable<{valid: boolean}> {
    return new Observable(subscriber => {
      setTimeout(() => {
        if (token === 'expired') {
          subscriber.error({ status: 400 });
        } else {
          subscriber.next({ valid: true });
          subscriber.complete();
        }
      }, 800);
    });
  }

  resetPassword(token: string, password: string): Observable<{success: boolean}> {
    return new Observable(subscriber => {
      setTimeout(() => {
        subscriber.next({ success: true });
        subscriber.complete();
      }, 1000);
    });
  }
}
