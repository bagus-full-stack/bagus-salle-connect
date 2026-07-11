import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';

export interface UnpaidInvoiceInfo {
  id: string;
  invoiceNumber: string;
  amount: number;
  eventDate: string;
}

export interface BlockInfo {
  unpaidInvoices: UnpaidInvoiceInfo[];
  blockedAt: string;
  reminderCount: number;
  accountReference: string;
}

export interface DashboardUser {
  firstName: string;
  pendingPenalty: boolean;
  accountStatus: 'ACTIVE' | 'BLOCKED';
}

export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  accountType: 'PARTICULIER' | 'PROFESSIONNEL';
  ifu?: string;
  rccm?: string;
  memberSince: string;
  gdprConsentAt: string;
  gdprConsentVersion: string;
  pendingPenalty: boolean;
}

export interface GdprRequest {
  id: string;
  type: 'EXPORT' | 'DELETE';
  createdAt: string;
  status: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  me(): Observable<DashboardUser> {
    const defaultUser: DashboardUser = {
      firstName: 'Jean',
      pendingPenalty: true,
      accountStatus: 'ACTIVE'
    };
    return of(defaultUser).pipe(delay(800));
  }

  getProfile(): Observable<UserProfile> {
    return of({
      id: 'usr_123',
      firstName: 'Jean',
      lastName: 'Dupont',
      email: 'jean.dupont@example.com',
      phone: '+225 01 02 03 04 05',
      accountType: 'PARTICULIER',
      memberSince: '2023-05-12T00:00:00.000Z',
      gdprConsentAt: '2023-05-12T10:00:00.000Z',
      gdprConsentVersion: 'v1.0',
      pendingPenalty: false
    } as UserProfile).pipe(delay(800));
  }

  updateProfile(data: any): Observable<UserProfile> {
    return of(data).pipe(delay(800));
  }

  getGdprRequests(): Observable<GdprRequest[]> {
    return of([
      { id: 'req_1', type: 'EXPORT', createdAt: '2024-01-10T00:00:00.000Z', status: 'COMPLETED' }
    ] as GdprRequest[]).pipe(delay(800));
  }

  submitGdprRequest(type: 'EXPORT' | 'DELETE'): Observable<{success: boolean}> {
    return of({ success: true }).pipe(delay(1000));
  }

  unblockUser(userId: string, reason?: string): Observable<{ success: boolean }> {
    return of({ success: true }).pipe(delay(500));
  }

  getBlockInfo(): Observable<BlockInfo | null> {
    return of({
      unpaidInvoices: [
        { id: 'inv-1', invoiceNumber: 'FAC-2026-0089', amount: 150000, eventDate: '2026-06-15T09:00:00Z' },
        { id: 'inv-2', invoiceNumber: 'FAC-2026-0102', amount: 50000, eventDate: '2026-07-01T14:00:00Z' }
      ],
      blockedAt: '2026-07-05T10:00:00Z',
      reminderCount: 2,
      accountReference: 'ACC-ABC-1234'
    }).pipe(delay(800));
  }
}
