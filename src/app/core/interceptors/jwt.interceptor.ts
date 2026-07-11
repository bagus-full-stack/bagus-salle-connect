import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ErrorService } from '../services/error.service';
import { CheckoutStateService } from '../services/checkout-state.service';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const errorService = inject(ErrorService);
  const checkoutState = inject(CheckoutStateService);
  const token = authService.getToken();
  
  // Ajouter le token JWT si disponible
  const authReq = token 
    ? req.clone({ headers: req.headers.set('Authorization', `Bearer ${token}`) })
    : req;
  
  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // Ne pas rediriger si déjà sur une page d'erreur
      const currentUrl = router.url;
      const isErrorPage = ['/500', '/403', '/auth/session-expiree', '/checkout/conflict']
        .some(p => currentUrl.startsWith(p));
      
      switch (error.status) {
        case 401:
          if (!req.url.includes('/auth/')) {
            authService.storeLastUrl(currentUrl);
            authService.sessionExpired.set(true);
            // Si pas de modal : router.navigate(['/auth/session-expiree'], { queryParams: { redirect: currentUrl } });
          }
          break;
        
        case 403:
          if (!isErrorPage) router.navigate(['/403']);
          break;
        
        case 409:
          if (req.url.includes('/reservations') && req.method === 'POST') {
            let body: any = {};
            try {
              if (req.body && typeof req.body === 'string') {
                body = JSON.parse(req.body);
              } else if (req.body && typeof req.body === 'object') {
                body = req.body;
              }
            } catch (e) {}
            checkoutState.setConflict(body.roomId || '', '', body.startDate || '', body.endDate || '');
            router.navigate(['/checkout/conflict']);
          }
          break;
        
        default:
          if (error.status >= 500 && !isErrorPage) {
            errorService.setContext(req.url, req.method);
            router.navigate(['/500']);
          }
      }
      
      return throwError(() => error);
    })
  );
};
