import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface SystemSettings {
  approvalDeadlineDays: number;
  freeCancellationHours: number;
  penaltyRate: number;
  penaltyExpiryMonths: number;
  documentRetentionDays: number;
  inactivityAnonymizationYears: number;
  maxPaymentReminders: number;
  firstReminderDaysAfterEvent: number;
  secondReminderDaysAfterEvent: number;
  tvaRate: number;
}

export type UpdateReservationRulesDto = Pick<SystemSettings, 'approvalDeadlineDays' | 'freeCancellationHours' | 'penaltyRate' | 'penaltyExpiryMonths'>;
export type UpdateBillingDto = Pick<SystemSettings, 'tvaRate'>;
export type UpdateRemindersDto = Pick<SystemSettings, 'maxPaymentReminders' | 'firstReminderDaysAfterEvent' | 'secondReminderDaysAfterEvent'>;
export type UpdateGdprDto = Pick<SystemSettings, 'documentRetentionDays' | 'inactivityAnonymizationYears'>;
export type UpdateNotificationsDto = any;

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private http = inject(HttpClient);
  private baseUrl = '/admin/settings';
  
  getSettings(): Observable<SystemSettings> {
    return this.http.get<SystemSettings>(this.baseUrl);
  }
  
  updateReservationRules(dto: UpdateReservationRulesDto): Observable<any> {
    return this.http.patch(`${this.baseUrl}/reservation-rules`, dto);
  }
  
  updateBilling(dto: UpdateBillingDto): Observable<any> {
    return this.http.patch(`${this.baseUrl}/billing`, dto);
  }
  
  updateReminders(dto: UpdateRemindersDto): Observable<any> {
    return this.http.patch(`${this.baseUrl}/reminders`, dto);
  }
  
  updateGdpr(dto: UpdateGdprDto): Observable<any> {
    return this.http.patch(`${this.baseUrl}/gdpr`, dto);
  }
  
  updateNotifications(dto: UpdateNotificationsDto): Observable<any> {
    return this.http.patch(`${this.baseUrl}/notifications`, dto);
  }
  
  publishGdprVersion(summary: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/gdpr-version`, { summary });
  }
  
  testEmail(adminEmail: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/test-email`, { email: adminEmail });
  }
}
