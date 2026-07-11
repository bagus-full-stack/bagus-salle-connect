import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';

export interface LineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface ClientInvoice {
  id: string;
  number: string;
  reservationReference: string;
  roomName: string;
  eventDate: string;
  emittedAt: string;
  amount: number;
  paymentMethod: 'SUR_PLACE' | 'CHEQUE';
  paymentStatus: 'PENDING' | 'PAID' | 'UNPAID' | 'VALIDATING';
  reminderCount?: number;
  pdfUrl?: string;
}

export interface InvoiceStats {
  totalBilled: number;
  totalPaid: number;
  totalPending: number;
  totalUnpaid: number;
}

export interface Invoice {
  id: string;
  number: string;
  emittedAt: string;
  dueDate: string;
  paymentMethod: 'SUR_PLACE' | 'CHEQUE';
  paymentStatus: 'PENDING' | 'PAID' | 'UNPAID';
  paidAt?: string;
  validatedBy?: string;
  company: {
    name: string;
    address: string;
    email: string;
    phone: string;
  };
  client: {
    name: string;
    email: string;
    ifu?: string;
    rccm?: string;
  };
  reservation: {
    reference: string;
    roomName: string;
    startDate: string;
    endDate: string;
    duration: number;
  };
  lineItems: LineItem[];
  subtotal: number;
  tva: number;
  tvaRate: number;
  total: number;
}

@Injectable({ providedIn: 'root' })
export class InvoiceService {
  getById(id: string): Observable<Invoice> {
    return of({
      id,
      number: 'FAC-2026-0089',
      emittedAt: '2026-07-05T08:00:00Z',
      dueDate: '2026-07-20T08:00:00Z',
      paymentMethod: 'SUR_PLACE' as 'SUR_PLACE' | 'CHEQUE',
      paymentStatus: 'PAID' as 'PENDING' | 'PAID' | 'UNPAID',
      paidAt: '2026-07-06T14:30:00Z',
      validatedBy: 'Admin User',
      company: {
        name: 'WorkSpace Pro SARL',
        address: "123 Avenue de l'Innovation, Abidjan, CI",
        email: 'contact@workspacepro.ci',
        phone: '+225 01 23 45 67 89'
      },
      client: {
        name: 'Entreprise ABC',
        email: 'compta@entrepriseabc.com',
        ifu: '1234567890',
        rccm: 'CI-ABJ-2020-B-1234'
      },
      reservation: {
        reference: 'RES-X789Y',
        roomName: 'Salle Conférence VIP',
        startDate: '2026-07-10T09:00:00Z',
        endDate: '2026-07-10T17:00:00Z',
        duration: 8
      },
      lineItems: [
        {
          description: 'Location Salle Conférence VIP (Journée complète)',
          quantity: 1,
          unitPrice: 150000,
          amount: 150000
        },
        {
          description: 'Pause café premium (par pers.)',
          quantity: 10,
          unitPrice: 5000,
          amount: 50000
        },
        {
          description: 'Vidéoprojecteur supplémentaire',
          quantity: 1,
          unitPrice: 25000,
          amount: 25000
        }
      ],
      subtotal: 225000,
      tvaRate: 18,
      tva: 40500,
      total: 265500
    }).pipe(delay(500));
  }

  getPdfUrl(id: string): Observable<string> {
    // In a real app, this would return a pre-signed URL or trigger a backend generation
    return of('/assets/mock-invoice.pdf').pipe(delay(500));
  }

  getMyInvoices(): Observable<{ invoices: ClientInvoice[], stats: InvoiceStats }> {
    const invoices: ClientInvoice[] = [
      {
        id: 'inv-1', number: 'FAC-2026-0089', reservationReference: 'RES-AB123',
        roomName: 'Salle Baobab', eventDate: '2026-07-10T09:00:00Z', emittedAt: '2026-07-05T10:00:00Z',
        amount: 150000, paymentMethod: 'SUR_PLACE', paymentStatus: 'PAID', pdfUrl: '/assets/mock-invoice.pdf'
      },
      {
        id: 'inv-2', number: 'FAC-2026-0102', reservationReference: 'RES-XY987',
        roomName: 'Salle Ébène', eventDate: '2026-07-01T14:00:00Z', emittedAt: '2026-06-25T10:00:00Z',
        amount: 50000, paymentMethod: 'CHEQUE', paymentStatus: 'UNPAID', reminderCount: 2
      },
      {
        id: 'inv-3', number: 'FAC-2026-0115', reservationReference: 'RES-KL456',
        roomName: 'Salle Acajou', eventDate: '2026-07-25T09:00:00Z', emittedAt: '2026-07-15T10:00:00Z',
        amount: 75000, paymentMethod: 'SUR_PLACE', paymentStatus: 'PENDING'
      },
      {
        id: 'inv-4', number: 'FAC-2026-0120', reservationReference: 'RES-MN654',
        roomName: 'Salle Iroko', eventDate: '2026-07-05T09:00:00Z', emittedAt: '2026-07-05T10:00:00Z',
        amount: 100000, paymentMethod: 'CHEQUE', paymentStatus: 'VALIDATING'
      }
    ];

    const stats: InvoiceStats = {
      totalBilled: 375000,
      totalPaid: 150000,
      totalPending: 75000,
      totalUnpaid: 50000
    };

    return of({ invoices, stats }).pipe(delay(800));
  }
}
