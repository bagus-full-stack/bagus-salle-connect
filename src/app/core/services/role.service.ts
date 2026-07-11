import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';

export type AdminRole = 'ADMIN' | 'SUPER_ADMIN';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  assignedAt: string;
  assignedBy: string;
}

@Injectable({ providedIn: 'root' })
export class RoleService {
  getAdminUsers(): Observable<AdminUser[]> {
    return of([
      { id: 'usr_1', name: 'John Doe', email: 'john@example.com', role: 'SUPER_ADMIN' as AdminRole, assignedAt: '2026-01-01T10:00:00Z', assignedBy: 'Système' },
      { id: 'usr_2', name: 'Jane Smith', email: 'jane@example.com', role: 'ADMIN' as AdminRole, assignedAt: '2026-06-15T14:30:00Z', assignedBy: 'John Doe' },
      { id: 'usr_3', name: 'Alice Dubois', email: 'alice@example.com', role: 'ADMIN' as AdminRole, assignedAt: '2026-07-02T09:15:00Z', assignedBy: 'John Doe' }
    ]).pipe(delay(600));
  }

  searchUsers(email: string): Observable<{email: string, name: string}[]> {
    return of([
      { email: 'test1@example.com', name: 'Test User 1' },
      { email: 'test2@example.com', name: 'Test User 2' }
    ]).pipe(delay(300));
  }

  grantRole(email: string, role: AdminRole): Observable<AdminUser> {
    return of({
      id: 'usr_' + Math.random().toString(36).substr(2, 9),
      name: 'Nouvel Admin',
      email: email,
      role: role,
      assignedAt: new Date().toISOString(),
      assignedBy: 'Current User'
    }).pipe(delay(500));
  }

  revokeRole(userId: string): Observable<{success: boolean}> {
    return of({ success: true }).pipe(delay(500));
  }

  changeRole(userId: string, role: AdminRole): Observable<{success: boolean}> {
    return of({ success: true }).pipe(delay(500));
  }
}
