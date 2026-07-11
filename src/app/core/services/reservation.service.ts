import { Injectable, inject } from '@angular/core';
import { Observable, of, delay, throwError } from 'rxjs';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError } from 'rxjs/operators';

export type ReservationStatus = 'PENDING_APPROVAL'|'APPROVED'|'CONFIRMED'|'REJECTED'|'CANCELLED';

export interface Reservation {
  id: string;
  reference: string;
  roomName: string;
  startDate: string;
  endDate: string;
  duration: number;
  totalPrice: number;
  status: ReservationStatus;
  createdAt: string;
  paymentStatus?: string;
  rejectionReason?: string;
  canCancel: boolean;
  canConfirm: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ReservationService {
  private http = inject(HttpClient);
  private router = inject(Router);

  create(dto: any): Observable<any> {
    return this.http.post('/api/reservations', dto).pipe(
      catchError((err: HttpErrorResponse) => {
        if (err.status === 409) {
          // Déjà géré par JwtInterceptor → redirect /checkout/conflict
        }
        if (err.status === 403) {
          // Compte bloqué → redirect /compte-bloque
          this.router.navigate(['/compte-bloque']);
        }
        return throwError(() => err);
      })
    );
  }

  myReservations(): Observable<Reservation[]> {
    const mockData: Reservation[] = [
      {
        id: '1',
        reference: 'RES-AB123C',
        roomName: 'Salle Baobab',
        startDate: new Date(Date.now() + 86400000 * 2).toISOString(),
        endDate: new Date(Date.now() + 86400000 * 2 + 7200000).toISOString(),
        duration: 2,
        totalPrice: 150000,
        status: 'APPROVED',
        createdAt: new Date().toISOString(),
        canCancel: true,
        canConfirm: true
      },
      {
        id: '2',
        reference: 'RES-XYZ789',
        roomName: 'Salle Karité',
        startDate: new Date(Date.now() + 86400000 * 5).toISOString(),
        endDate: new Date(Date.now() + 86400000 * 5 + 14400000).toISOString(),
        duration: 4,
        totalPrice: 200000,
        status: 'PENDING_APPROVAL',
        createdAt: new Date().toISOString(),
        canCancel: true,
        canConfirm: false
      }
    ];
    return of(mockData).pipe(delay(1000));
  }

  getById(id: string): Observable<any> {
    return of({
      id,
      reference: 'RES-AB123C',
      status: 'APPROVED',
      roomName: 'Salle Baobab',
      roomId: '123',
      roomContactPhone: '+225 01 02 03 04 05',
      startDate: new Date(Date.now() + 86400000 * 2).toISOString(),
      endDate: new Date(Date.now() + 86400000 * 2 + 7200000).toISOString(),
      duration: 2,
      baseAmount: 150000,
      penaltyAmount: 0,
      totalAmount: 150000,
      paymentMethod: 'SUR_PLACE',
      paymentStatus: 'PENDING',
      timeline: [
        { label: 'Demande soumise', date: new Date(Date.now() - 86400000).toISOString(), completed: true, current: false },
        { label: 'Approuvée', date: new Date().toISOString(), completed: true, current: true },
        { label: 'Confirmée', date: '', completed: false, current: false }
      ],
      cancellationDeadline: new Date(Date.now() + 86400000).toISOString(),
      hasPenaltyRisk: true
    }).pipe(delay(1000));
  }

  confirm(id: string): Observable<{ success: boolean }> {
    return of({ success: true }).pipe(delay(1000));
  }

  getCancellationInfo(id: string): Observable<any> {
    const hoursUntilEvent = Math.floor(Math.random() * 48);
    const isLateCancellation = hoursUntilEvent < 24;
    const totalAmount = 150000;
    
    return of({
      reservationId: id,
      reference: 'RES-AB123C',
      roomName: 'Salle Baobab',
      startDate: new Date(Date.now() + hoursUntilEvent * 3600000).toISOString(),
      endDate: new Date(Date.now() + (hoursUntilEvent + 2) * 3600000).toISOString(),
      totalAmount,
      isLateCancellation,
      penaltyAmount: isLateCancellation ? totalAmount * 0.1 : 0,
      hoursUntilEvent
    }).pipe(delay(800));
  }

  cancel(id: string): Observable<{ success: boolean }> {
    return of({ success: true }).pipe(delay(1500));
  }
}
