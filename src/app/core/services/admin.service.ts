import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';

export interface DashboardStats {
  pendingRequests: number;
  newToday: number;
  confirmedThisMonth: number;
  pendingPayments: number;
  unpaidCount: number;
  blockedCount: number;
}
export interface RecentRequest {
  reference: string;
  userName: string;
  roomName: string;
  requestedDate: string;
  status: string;
}
export interface SystemAlert {
  type: 'warning' | 'error' | 'info' | 'success';
  message: string;
  link?: string;
}
export interface OccupationData {
  label: string;
  petitFormat: number;
  grandFormat: number;
}
export interface AdminReservation {
  id: string;
  reference: string;
  userName: string;
  userEmail: string;
  roomName: string;
  startDate: string;
  endDate: string;
  duration: number;
  totalPrice: number;
  status: string;
  submittedAt: string;
  expiresAt: string;
  daysUntilExpiry: number;
  isExpiringSoon: boolean;
}
export interface PendingPayment {
  id: string;
  reservationReference: string;
  userName: string;
  userEmail: string;
  amount: number;
  submittedAt: string;
  chequeDocumentUrl: string;
  idDocumentUrl: string;
  chequeDetails?: { ordre: string; banque: string; montant: number; };
}
export interface UnpaidInvoice {
  id: string;
  reference: string;
  reservationReference: string;
  userName: string;
  userEmail: string;
  amount: number;
  eventDate: string;
  reminderCount: number;
  lastReminderAt: string;
  accountStatus: string;
  userId: string;
}
export interface ConflictingSlot {
  reference: string;
  startDate: string;
  endDate: string;
  status: string;
}
export interface AdminReservationDetail {
  id: string;
  reference: string;
  status: string;
  expiresAt: string;
  daysUntilExpiry: number;
  room: { id: string; name: string; capacity: number; };
  user: {
    id: string; name: string; email: string;
    accountType: string; ifu?: string; rccm?: string;
    totalReservations: number; lateCancellations: number;
    accountStatus: string; pendingPenalty: boolean;
  };
  startDate: string;
  endDate: string;
  duration: number;
  baseAmount: number;
  penaltyAmount: number;
  totalAmount: number;
  paymentMethod: string;
  createdAt: string;
  conflictingReservations: ConflictingSlot[];
}
export interface ReservationFilter {
  status: string;
  search: string;
  startDate: string;
  endDate: string;
  room: string;
}
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  totalPages: number;
}

export interface AdminUserRow {
  id: string; name: string; email: string; initials: string;
  accountType: 'PARTICULIER' | 'PROFESSIONNEL';
  isEmailVerified: boolean; accountStatus: 'ACTIVE'|'BLOCKED'|'INACTIVE';
  reservationCount: number; hasPendingPenalty: boolean;
  lastLoginAt: string; gdprConsentAt: string;
}
export interface ReservationSummary {
  id: string; reference: string; date: string; amount: number; status: string;
}
export interface InvoiceSummary {
  id: string; reference: string; date: string; amount: number; status: string;
}
export interface AuditLog {
  date: string; action: string; details: string; ip?: string;
}
export interface UserDetailPanel {
  profile: AdminUserRow & { phone?: string; ifu?: string; rccm?: string; };
  reservations: ReservationSummary[];
  invoices: InvoiceSummary[];
  auditEntries: AuditLog[];
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  getDashboardData(): Observable<any> {
    return of({
      stats: {
        pendingRequests: 12,
        newToday: 3,
        confirmedThisMonth: 45,
        pendingPayments: 8,
        unpaidCount: 5,
        blockedCount: 2
      },
      recent: [],
      alerts: [],
      occupation: []
    }).pipe(delay(800));
  }
  
  getReservations(filters: ReservationFilter, page: number): Observable<PaginatedResponse<AdminReservation>> {
    return of({
      data: [],
      total: 0,
      page,
      totalPages: 1
    }).pipe(delay(600));
  }
  
  approveReservation(id: string): Observable<{ success: boolean }> { return of({ success: true }).pipe(delay(500)); }
  rejectReservation(id: string, reason: string): Observable<{ success: boolean }> { return of({ success: true }).pipe(delay(500)); }
  
  getReservationDetail(id: string): Observable<AdminReservationDetail> {
    return of({} as AdminReservationDetail).pipe(delay(800));
  }
  
  getPendingPayments(): Observable<PendingPayment[]> { return of([]).pipe(delay(500)); }
  getUnpaidInvoices(): Observable<UnpaidInvoice[]> { return of([]).pipe(delay(500)); }
  
  validateCheque(id: string): Observable<{ success: boolean }> { return of({ success: true }).pipe(delay(500)); }
  rejectDocuments(id: string, reason: string): Observable<{ success: boolean }> { return of({ success: true }).pipe(delay(500)); }
  logDocumentAccess(paymentId: string, docType: string): Observable<{ signedUrl: string }> { return of({ signedUrl: '' }).pipe(delay(200)); }
  markInvoicePaid(id: string): Observable<{ success: boolean }> { return of({ success: true }).pipe(delay(500)); }

  getUsers(filters: any, page: number): Observable<PaginatedResponse<AdminUserRow>> {
    const data: AdminUserRow[] = [
      { id: 'usr_1', name: 'Alice Dupont', email: 'alice@test.com', initials: 'AD', accountType: 'PARTICULIER' as 'PARTICULIER' | 'PROFESSIONNEL', isEmailVerified: true, accountStatus: 'ACTIVE' as 'ACTIVE'|'BLOCKED'|'INACTIVE', reservationCount: 5, hasPendingPenalty: false, lastLoginAt: '2026-07-06T10:00:00Z', gdprConsentAt: '2026-01-01T10:00:00Z' },
      { id: 'usr_2', name: 'Bob Martin', email: 'bob@test.com', initials: 'BM', accountType: 'PROFESSIONNEL', isEmailVerified: true, accountStatus: 'BLOCKED', reservationCount: 2, hasPendingPenalty: true, lastLoginAt: '2026-06-06T10:00:00Z', gdprConsentAt: '2026-01-01T10:00:00Z' },
    ];
    return of({ data, total: 2, page, totalPages: 1 }).pipe(delay(500));
  }
  
  getUserDetail(id: string): Observable<UserDetailPanel> {
    return of({
      profile: { id, name: 'Alice Dupont', email: 'alice@test.com', initials: 'AD', accountType: 'PARTICULIER' as 'PARTICULIER' | 'PROFESSIONNEL', isEmailVerified: true, accountStatus: 'ACTIVE' as 'ACTIVE'|'BLOCKED'|'INACTIVE', reservationCount: 5, hasPendingPenalty: false, lastLoginAt: '2026-07-06T10:00:00Z', gdprConsentAt: '2026-01-01T10:00:00Z', phone: '+226 12 34 56 78' },
      reservations: [
        { id: 'r1', reference: 'RES-001', date: '2026-07-01T10:00:00Z', amount: 150000, status: 'COMPLETED' }
      ],
      invoices: [],
      auditEntries: [{ date: '2026-07-01T10:00:00Z', action: 'Connexion', details: 'Connexion réussie' }]
    }).pipe(delay(500));
  }
  
  blockUser(id: string, reason: string): Observable<{ success: boolean }> { return of({ success: true }).pipe(delay(300)); }
  unblockUser(id: string): Observable<{ success: boolean }> { return of({ success: true }).pipe(delay(300)); }
  liftPenalty(id: string): Observable<{ success: boolean }> { return of({ success: true }).pipe(delay(300)); }
  anonymize(id: string): Observable<{ success: boolean }> { return of({ success: true }).pipe(delay(300)); }
}
