import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';

export type AuditAction = 
  'DOCUMENT_ACCESS' | 'RESERVATION_APPROVED' | 'RESERVATION_REJECTED' |
  'PAYMENT_VALIDATED' | 'ROLE_CHANGED' | 'GDPR_REQUEST' |
  'AUTO_REJECTION' | 'UNPAID_REMINDER' | 'ACCOUNT_BLOCKED' | 'ACCOUNT_UNBLOCKED';

export interface AuditLog {
  id: string;
  timestamp: string;
  userEmail: string;
  userRole: string;
  action: AuditAction;
  targetType: string;
  targetId: string;
  ipAddress: string;
  details: string;
  isSystem: boolean;
}

export interface AuditFilter {
  search: string;
  action: string;
  from: string;
  to: string;
}

export interface PaginatedAuditResponse {
  data: AuditLog[];
  total: number;
  page: number;
  totalPages: number;
  systemCount: number;
}

@Injectable({
  providedIn: 'root'
})
export class AuditService {
  getLogs(filters: AuditFilter, page: number): Observable<PaginatedAuditResponse> {
    const mockLogs: AuditLog[] = [
      { id: 'log_1', timestamp: '2026-07-07T09:15:22Z', userEmail: 'admin@espace.com', userRole: 'SUPER_ADMIN', action: 'DOCUMENT_ACCESS', targetType: 'PAYMENT', targetId: 'pay_123', ipAddress: '192.168.1.55', details: 'Accès au scan du chèque. Motif : Vérification de la signature.', isSystem: false },
      { id: 'log_2', timestamp: '2026-07-07T08:30:00Z', userEmail: 'system@espace.com', userRole: 'SYSTEM', action: 'UNPAID_REMINDER', targetType: 'INVOICE', targetId: 'inv_456', ipAddress: '127.0.0.1', details: 'Envoi automatique de relance J+5 pour facture impayée.', isSystem: true },
      { id: 'log_3', timestamp: '2026-07-06T18:45:10Z', userEmail: 'admin@espace.com', userRole: 'SUPER_ADMIN', action: 'RESERVATION_APPROVED', targetType: 'RESERVATION', targetId: 'res_789', ipAddress: '192.168.1.55', details: 'Réservation approuvée après réception du paiement.', isSystem: false },
      { id: 'log_4', timestamp: '2026-07-06T14:20:05Z', userEmail: 'manager@espace.com', userRole: 'ADMIN', action: 'ROLE_CHANGED', targetType: 'USER', targetId: 'usr_321', ipAddress: '10.0.0.12', details: 'Rôle modifié de USER à ADMIN par manager@espace.com.', isSystem: false },
    ];
    
    // Simulate filtering
    let filtered = [...mockLogs];
    if (filters.action && filters.action !== 'all') {
      filtered = filtered.filter(l => l.action === filters.action);
    }
    
    return of({
      data: filtered,
      total: 1450,
      page: page,
      totalPages: 29,
      systemCount: 450
    }).pipe(delay(600));
  }

  exportCsv(filters: AuditFilter): Observable<Blob> {
    const csvData = new Blob(['id,timestamp,userEmail,action\n1,2026-07-07,admin@espace.com,DOCUMENT_ACCESS'], { type: 'text/csv' });
    return of(csvData).pipe(delay(800));
  }
}
