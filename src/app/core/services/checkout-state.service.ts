import { Injectable, signal } from '@angular/core';

export interface ConflictInfo {
  requestedRoom?: any;
  requestedSlot: {
    startDate: string;
    endDate: string;
  };
}

@Injectable({ providedIn: 'root' })
export class CheckoutStateService {
  lastConflictInfo = signal<ConflictInfo | null>(null);
  
  setConflict(roomId: string, roomName: string, startDate: string, endDate: string) {
    this.lastConflictInfo.set({
      requestedRoom: { id: roomId, name: roomName },
      requestedSlot: { startDate, endDate }
    });
  }
}
