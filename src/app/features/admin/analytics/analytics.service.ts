import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { Observable } from 'rxjs';

export interface AnalyticsData {
  revenue: {
    total: number;
    byWeek: { label: string; value: number }[];
  };
  reservations: {
    total: number;
    byStatus: {
      CONFIRMED: number;
      APPROVED: number;
      PENDING_APPROVAL: number;
      CANCELLED: number;
    };
    cancellations: {
      free: number;
      late: number;
    };
  };
  occupancy: {
    overall: number;
    petitFormat: { percentage: number };
    grandFormat: { percentage: number };
    byDay: { label: string; value: number }[];
  };
  payments: {
    penaltiesCollected: number;
  };
}

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private http = inject(HttpClient);
  private baseUrl = '/admin/analytics';
  
  getAnalytics(range: string, from?: string, to?: string): Observable<AnalyticsData> {
    const params: any = { range, ...(from && { from }), ...(to && { to }) };
    return this.http.get<AnalyticsData>(this.baseUrl, { params });
  }
  
  getCronStatus(): Observable<any> {
    return this.http.get('/admin/system/cron-status');
  }
  
  exportCsv(range: string): Observable<Blob> {
    return this.http.get('/admin/analytics/export', {
      params: { range },
      responseType: 'blob'
    }).pipe(
      tap(blob => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `analytics-${range}-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      })
    );
  }
}
