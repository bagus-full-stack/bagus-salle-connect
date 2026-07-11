import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { InvoiceService, Invoice } from '../../../core/services/invoice.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-invoice-detail-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="min-h-screen bg-gray-50 pb-12 print:bg-white print:pb-0">
      
      <!-- ACTION BAR -->
      <div class="bg-white border-b border-gray-200 sticky top-0 z-10 print:hidden">
        <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <!-- Breadcrumb -->
          <div class="flex items-center gap-2 text-sm">
            <a routerLink="/client/invoices" class="text-gray-500 hover:text-gray-900 transition-colors flex items-center gap-1">
              <span class="material-icons text-[18px]">arrow_back</span>
              Retour aux factures
            </a>
            <span class="text-gray-300">/</span>
            <span class="text-gray-900 font-medium">Facture {{ invoice()?.number || '...' }}</span>
          </div>
          
          <!-- Actions -->
          <div class="flex items-center gap-4">
            @if (invoice(); as inv) {
              <!-- Status Pill -->
              <span 
                class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold"
                [ngClass]="{
                  'bg-amber-100 text-amber-800': inv.paymentStatus === 'PENDING',
                  'bg-emerald-100 text-emerald-800': inv.paymentStatus === 'PAID',
                  'bg-red-100 text-red-800': inv.paymentStatus === 'UNPAID'
                }">
                @if (inv.paymentStatus === 'PENDING') { En attente }
                @if (inv.paymentStatus === 'PAID') { Payée }
                @if (inv.paymentStatus === 'UNPAID') { Impayée }
              </span>

              <div class="h-6 w-px bg-gray-200 mx-1"></div>

              <!-- Buttons -->
              <button 
                (click)="printInvoice()"
                class="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-bold text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-colors">
                <span class="material-icons text-[18px]">print</span>
                Imprimer
              </button>

              <button 
                (click)="downloadPdf()"
                [disabled]="isDownloading()"
                class="inline-flex items-center gap-2 px-4 py-2 border border-transparent rounded-lg text-sm font-bold text-white bg-amber-500 hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-colors shadow-sm disabled:opacity-50">
                @if (isDownloading()) {
                  <span class="material-icons animate-spin text-[18px]">refresh</span>
                } @else {
                  <span class="material-icons text-[18px]">file_download</span>
                }
                Télécharger PDF
              </button>
            }
          </div>
        </div>
      </div>

      <!-- MAIN CONTENT -->
      <main class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 print:mt-0 print:p-0">
        
        @if (isLoading()) {
          <div class="flex justify-center py-20 print:hidden">
            <span class="material-icons animate-spin text-amber-500 text-4xl">refresh</span>
          </div>
        } @else if (invoice(); as inv) {
          <!-- INVOICE DOCUMENT -->
          <div class="invoice-document relative bg-white shadow-lg rounded-xl p-10 max-w-3xl mx-auto print:shadow-none print:rounded-none print:p-0 overflow-hidden">
            
            <!-- WATERMARK -->
            @if (inv.paymentStatus !== 'PENDING') {
              <div class="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden z-0">
                <div 
                  class="text-8xl font-black rotate-[-30deg] opacity-10 tracking-widest uppercase"
                  [ngClass]="{
                    'text-emerald-500': inv.paymentStatus === 'PAID',
                    'text-red-500': inv.paymentStatus === 'UNPAID'
                  }">
                  {{ inv.paymentStatus === 'PAID' ? 'PAYÉ' : 'IMPAYÉ' }}
                </div>
              </div>
            }

            <div class="relative z-10">
              <!-- HEADER -->
              <div class="flex justify-between items-start mb-8">
                <!-- Emetteur / Logo -->
                <div>
                  <div class="flex items-center gap-2 mb-4">
                    <div class="w-10 h-10 bg-amber-500 rounded-lg flex items-center justify-center text-white print:border print:border-amber-500 print:text-amber-500 print:bg-transparent">
                      <span class="material-icons text-xl">meeting_room</span>
                    </div>
                    <span class="text-xl font-bold font-display tracking-tight text-gray-900">SallesConnect</span>
                  </div>
                  <div class="text-sm text-gray-600 space-y-1">
                    <p class="font-bold text-gray-900">{{ inv.company.name }}</p>
                    <p>{{ inv.company.address }}</p>
                    <p>{{ inv.company.email }}</p>
                    <p>{{ inv.company.phone }}</p>
                  </div>
                </div>

                <!-- Type & Number -->
                <div class="text-right">
                  <h1 class="text-4xl font-bold text-[#1E2A3A] tracking-tight mb-2">FACTURE</h1>
                  <p class="text-gray-500 font-mono text-lg mb-4">N° {{ inv.number }}</p>
                  
                  <div class="text-sm space-y-1">
                    <p class="flex justify-end gap-2">
                      <span class="text-gray-500">Date d'émission :</span>
                      <span class="font-medium text-gray-900">{{ inv.emittedAt | date:'dd/MM/yyyy' }}</span>
                    </p>
                    <p class="flex justify-end gap-2">
                      <span class="text-gray-500">Date d'échéance :</span>
                      <span class="font-medium text-gray-900">{{ inv.dueDate | date:'dd/MM/yyyy' }}</span>
                    </p>
                  </div>
                </div>
              </div>

              <div class="border-t-2 border-[#1E2A3A] my-6"></div>

              <!-- BILLING PARTIES -->
              <div class="grid grid-cols-2 gap-8 mb-8">
                <div class="bg-gray-50 p-5 rounded-xl border border-gray-100 print:border-0 print:bg-transparent print:p-0">
                  <h3 class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Émetteur</h3>
                  <div class="text-sm space-y-1">
                    <p class="font-bold text-gray-900">{{ inv.company.name }}</p>
                    <p class="text-gray-600">{{ inv.company.address }}</p>
                  </div>
                </div>
                
                <div class="bg-gray-50 p-5 rounded-xl border border-gray-100 print:border-0 print:bg-transparent print:p-0">
                  <h3 class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Facturé à</h3>
                  <div class="text-sm space-y-1">
                    <p class="font-bold text-gray-900 text-lg">{{ inv.client.name }}</p>
                    <p class="text-gray-600 mb-2">{{ inv.client.email }}</p>
                    
                    @if (inv.client.ifu || inv.client.rccm) {
                      <div class="pt-2 mt-2 border-t border-gray-200">
                        @if (inv.client.ifu) {
                          <p class="flex justify-between">
                            <span class="text-gray-500">IFU :</span>
                            <span class="font-mono text-gray-900">{{ inv.client.ifu }}</span>
                          </p>
                        }
                        @if (inv.client.rccm) {
                          <p class="flex justify-between mt-1">
                            <span class="text-gray-500">RCCM :</span>
                            <span class="text-gray-900">{{ inv.client.rccm }}</span>
                          </p>
                        }
                      </div>
                    }
                  </div>
                </div>
              </div>

              <!-- RESERVATION DETAILS -->
              <div class="bg-slate-50 border border-slate-100 rounded-xl p-5 mb-8 print:border-gray-300">
                <h3 class="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
                  <span class="material-icons text-slate-400 text-[18px]">event</span>
                  Détails de la réservation
                </h3>
                <div class="grid grid-cols-2 gap-y-3 text-sm">
                  <div class="flex flex-col">
                    <span class="text-slate-500 text-xs">Référence</span>
                    <span class="font-medium text-slate-900 font-mono">{{ inv.reservation.reference }}</span>
                  </div>
                  <div class="flex flex-col">
                    <span class="text-slate-500 text-xs">Salle</span>
                    <span class="font-medium text-slate-900">{{ inv.reservation.roomName }}</span>
                  </div>
                  <div class="flex flex-col">
                    <span class="text-slate-500 text-xs">Date et heure de début</span>
                    <span class="font-medium text-slate-900">{{ inv.reservation.startDate | date:'dd/MM/yyyy à HH:mm' }}</span>
                  </div>
                  <div class="flex flex-col">
                    <span class="text-slate-500 text-xs">Durée</span>
                    <span class="font-medium text-slate-900">{{ inv.reservation.duration }} heure(s)</span>
                  </div>
                </div>
              </div>

              <!-- LINE ITEMS -->
              <div class="mb-8">
                <table class="w-full text-sm text-left">
                  <thead class="bg-gray-100 text-gray-600 font-bold border-b-2 border-gray-200">
                    <tr>
                      <th class="px-4 py-3 rounded-tl-lg print:rounded-none">Description</th>
                      <th class="px-4 py-3 text-center">Qté</th>
                      <th class="px-4 py-3 text-right">Prix unit. (XOF)</th>
                      <th class="px-4 py-3 text-right rounded-tr-lg print:rounded-none">Montant (XOF)</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-gray-100">
                    @for (item of inv.lineItems; track item.description) {
                      <tr class="group">
                        <td class="px-4 py-4 text-gray-900 font-medium">{{ item.description }}</td>
                        <td class="px-4 py-4 text-center text-gray-600">{{ item.quantity }}</td>
                        <td class="px-4 py-4 text-right text-gray-600">{{ item.unitPrice | number:'1.0-0' }}</td>
                        <td class="px-4 py-4 text-right text-gray-900 font-bold">{{ item.amount | number:'1.0-0' }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>

              <!-- TOTALS -->
              <div class="flex justify-end mb-8">
                <div class="w-full max-w-sm">
                  <table class="w-full text-sm">
                    <tr class="text-gray-600">
                      <td class="py-2 pr-4 text-right">Sous-total HT :</td>
                      <td class="py-2 text-right font-medium text-gray-900 w-32">{{ inv.subtotal | number:'1.0-0' }} XOF</td>
                    </tr>
                    <tr class="text-gray-600">
                      <td class="py-2 pr-4 text-right">TVA ({{ inv.tvaRate }}%) :</td>
                      <td class="py-2 text-right font-medium text-gray-900">{{ inv.tva | number:'1.0-0' }} XOF</td>
                    </tr>
                    <tr>
                      <td colspan="2" class="pt-4">
                        <div class="border-t-2 border-[#1E2A3A] pt-4 flex justify-between items-baseline">
                          <span class="font-bold text-gray-900 text-lg">TOTAL TTC :</span>
                          <span class="text-2xl font-black text-[#1E2A3A]">{{ inv.total | number:'1.0-0' }} XOF</span>
                        </div>
                      </td>
                    </tr>
                  </table>
                </div>
              </div>

              <!-- PAYMENT BOX -->
              <div class="bg-gray-50 border border-gray-200 rounded-xl p-5 print:border-gray-300">
                <h3 class="text-sm font-bold text-gray-900 mb-2">Informations de paiement</h3>
                <div class="text-sm text-gray-600 space-y-1">
                  <p>
                    <span class="font-medium text-gray-700">Mode de règlement :</span> 
                    {{ inv.paymentMethod === 'SUR_PLACE' ? 'Paiement sur place (espèces/carte)' : 'Chèque bancaire' }}
                  </p>
                  <p>
                    <span class="font-medium text-gray-700">Statut :</span> 
                    @if (inv.paymentStatus === 'PAID') {
                      <span class="text-emerald-600 font-bold">Acquittée le {{ inv.paidAt | date:'dd/MM/yyyy' }}</span>
                    } @else if (inv.paymentStatus === 'UNPAID') {
                      <span class="text-red-600 font-bold">En retard / Impayée</span>
                    } @else {
                      <span class="text-amber-600 font-bold">En attente de paiement (échéance le {{ inv.dueDate | date:'dd/MM/yyyy' }})</span>
                    }
                  </p>
                  @if (inv.paymentStatus === 'PENDING') {
                    <p class="pt-2 mt-2 border-t border-gray-200 text-xs italic text-gray-500">
                      Veuillez vous présenter à l'accueil pour effectuer le règlement avant le début de votre réservation.
                    </p>
                  }
                </div>
              </div>

              <!-- FOOTER DOCUMENT -->
              <div class="border-t border-gray-200 mt-12 pt-6 text-center">
                <p class="text-xs text-gray-400 leading-relaxed max-w-2xl mx-auto">
                  {{ inv.company.name }} - SARL au capital de 5 000 000 FCFA - RCCM : CI-ABJ-2020-B-1234 - CC : 1234567890<br>
                  En cas de retard de paiement, des pénalités de retard calculées sur la base de 3 fois le taux d'intérêt légal seront appliquées, ainsi qu'une indemnité forfaitaire pour frais de recouvrement de 25 000 FCFA.
                </p>
                <div class="text-xs text-gray-300 mt-4 font-mono">Page 1/1</div>
              </div>

            </div>
          </div>
        }

      </main>
    </div>
  `,
  styles: [`
    @media print {
      @page {
        size: A4 portrait;
        margin: 1.5cm;
      }
      body {
        print-color-adjust: exact;
        -webkit-print-color-adjust: exact;
      }
    }
  `]
})
export class InvoiceDetailPageComponent implements OnInit {
  route = inject(ActivatedRoute);
  invoiceService = inject(InvoiceService);
  toastService = inject(ToastService);

  invoice = signal<Invoice | null>(null);
  isLoading = signal(true);
  isDownloading = signal(false);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadInvoice(id);
    }
  }

  loadInvoice(id: string) {
    this.isLoading.set(true);
    this.invoiceService.getById(id).subscribe({
      next: (data) => {
        this.invoice.set(data);
        this.isLoading.set(false);
      },
      error: () => {
        this.toastService.error('Erreur', 'Impossible de charger la facture');
        this.isLoading.set(false);
      }
    });
  }

  downloadPdf() {
    const inv = this.invoice();
    if (!inv) return;

    this.isDownloading.set(true);
    this.invoiceService.getPdfUrl(inv.id).subscribe({
      next: (url) => {
        window.open(url, '_blank');
        this.isDownloading.set(false);
      },
      error: () => {
        this.toastService.error('Erreur', 'Le téléchargement a échoué');
        this.isDownloading.set(false);
      }
    });
  }

  printInvoice() {
    window.print();
  }
}
