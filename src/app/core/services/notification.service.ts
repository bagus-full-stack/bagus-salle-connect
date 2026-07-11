import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';

export type NotifType = 'RESERVATION_APPROVED'|'RESERVATION_REJECTED'|'PAYMENT_REMINDER'|'PAYMENT_VALIDATED'|'AUTO_REJECTION'|'ACTION_REQUIRED';

export interface AppNotification {
  id: string;
  type: NotifType;
  title: string;
  body: string;
  ctaLabel?: string;
  ctaRoute?: string;
  isRead: boolean;
  createdAt: string;
  urgencyLevel?: 'high'|'medium'|'low';
}

export interface NotifPreferences {
  approvalEmail: boolean;
  paymentReminderEmail: boolean;
  rejectionEmail: boolean;
  chequeValidatedEmail: boolean;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  getAll(): Observable<AppNotification[]> {
    return of([
      {
        id: 'n1', type: 'PAYMENT_REMINDER', title: 'Facture impayée', body: 'Votre facture FAC-2026-0089 est en attente de paiement.',
        ctaLabel: 'Voir la facture', ctaRoute: '/client/invoices', isRead: false, createdAt: new Date().toISOString(), urgencyLevel: 'high'
      },
      {
        id: 'n2', type: 'RESERVATION_APPROVED', title: 'Réservation approuvée', body: 'Votre réservation pour la Salle Baobab a été approuvée.',
        isRead: true, createdAt: new Date(Date.now() - 86400000).toISOString()
      },
      {
        id: 'n3', type: 'PAYMENT_VALIDATED', title: 'Paiement validé', body: 'Nous avons bien reçu votre paiement.',
        isRead: true, createdAt: new Date(Date.now() - 2 * 86400000).toISOString()
      }
    ] as AppNotification[]).pipe(delay(500));
  }

  getPreferences(): Observable<NotifPreferences> {
    return of({
      approvalEmail: true,
      paymentReminderEmail: true,
      rejectionEmail: true,
      chequeValidatedEmail: false
    }).pipe(delay(500));
  }

  markAsRead(id: string): Observable<{ success: boolean }> {
    return of({ success: true }).pipe(delay(200));
  }

  markAllRead(): Observable<{ success: boolean }> {
    return of({ success: true }).pipe(delay(500));
  }

  delete(id: string): Observable<{ success: boolean }> {
    return of({ success: true }).pipe(delay(200));
  }

  savePreferences(prefs: NotifPreferences): Observable<{ success: boolean }> {
    return of({ success: true }).pipe(delay(500));
  }
}
