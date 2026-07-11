import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';

export interface ConflictInfo {
  requestedRoom: { id: string; name: string; };
  requestedSlot: { startDate: string; endDate: string; };
  alternativeRoom?: {
    id: string; name: string; capacity: number;
    hourlyPrice: number; fullDayPrice: number;
    isAvailable: boolean;
  };
  alternativeSlots?: { startDate: string; endDate: string; }[];
}

@Injectable({ providedIn: 'root' })
export class CheckoutService {
  private lastConflictInfo: ConflictInfo | null = {
    requestedRoom: { id: 'room-1', name: 'Salle Ébène' },
    requestedSlot: { startDate: new Date().toISOString(), endDate: new Date(Date.now() + 3600000).toISOString() },
    alternativeRoom: {
      id: 'room-2', name: 'Salle Baobab', capacity: 12,
      hourlyPrice: 15000, fullDayPrice: 100000,
      isAvailable: true
    }
  };

  getLastConflictInfo(): Observable<ConflictInfo | null> {
    return of(this.lastConflictInfo).pipe(delay(500));
  }
}
