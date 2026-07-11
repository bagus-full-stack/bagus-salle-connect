import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { InvoiceService, ClientInvoice, InvoiceStats } from '../../../core/services/invoice.service';
import { ToastService } from '../../../core/services/toast.service';

type InvoiceFilterStatus = 'ALL' | 'PENDING' | 'PAID' | 'UNPAID' | 'VALIDATING';

@Component({
  selector: 'app-client-invoices-page',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="min-h-screen bg-gray-50 flex flex-col">
      <!-- NAVBAR -->
      <header class="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center shadow-sm">
              <span class="material-icons text-white text-[16px]">meeting_room</span>
            </div>
            <span class="text-xl font-bold font-display tracking-tight text-gray-900">WorkSpace Pro</span>
          </div>
          <div class="flex items-center gap-4">
            <button class="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 hover:bg-gray-200 transition-colors">
              <span class="material-icons text-[18px]">notifications</span>
            </button>
            <div class="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-bold text-sm">
              JD
            </div>
          </div>
        </div>

        <!-- SUB-NAV TABS -->
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav class="flex gap-6 border-b border-gray-200">
            <a routerLink="/client/dashboard" class="py-3 px-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-gray-300 transition-colors">
              Vue d'ensemble
            </a>
            <a routerLink="/client/reservations" class="py-3 px-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-gray-300 transition-colors">
              Mes réservations
            </a>
            <a routerLink="/client/invoices" class="py-3 px-1 border-b-2 border-amber-500 text-sm font-bold text-amber-600">
              Mes factures
            </a>
            <a routerLink="/client/profile" class="py-3 px-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-gray-300 transition-colors">
              Mon profil
            </a>
          </nav>
        </div>
      </header>

      <!-- MAIN CONTENT -->
      <main class="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        
        @if (isLoading()) {
          <div class="flex flex-col items-center justify-center py-20">
            <span class="material-icons animate-spin text-amber-500 text-4xl mb-4">refresh</span>
            <p class="text-gray-500 font-medium">Chargement de vos factures...</p>
          </div>
        } @else {
          
          <div class="mb-8 flex items-end justify-between">
            <div>
              <h1 class="text-2xl font-bold font-display text-gray-900 tracking-tight">Facturation</h1>
              <p class="text-sm text-gray-500 mt-1">Gérez vos paiements et téléchargez vos factures</p>
            </div>
          </div>

          @if (stats(); as st) {
            <!-- KPI STRIP -->
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div class="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
                <span class="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 block">Total facturé</span>
                <span class="text-2xl font-bold text-gray-900">{{ st.totalBilled | number:'1.0-0' }} <span class="text-sm font-normal text-gray-500">XOF</span></span>
              </div>
              <div class="bg-white rounded-xl border border-emerald-200 p-4 shadow-sm">
                <span class="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-1 block">Payé</span>
                <span class="text-2xl font-bold text-emerald-700">{{ st.totalPaid | number:'1.0-0' }} <span class="text-sm font-normal text-emerald-600/70">XOF</span></span>
              </div>
              <div class="bg-white rounded-xl border border-amber-200 p-4 shadow-sm">
                <span class="text-xs font-bold text-amber-600 uppercase tracking-wider mb-1 block">À régler</span>
                <span class="text-2xl font-bold text-amber-700">{{ st.totalPending | number:'1.0-0' }} <span class="text-sm font-normal text-amber-600/70">XOF</span></span>
              </div>
              <div class="bg-white rounded-xl border border-red-200 p-4 shadow-sm">
                <span class="text-xs font-bold text-red-600 uppercase tracking-wider mb-1 block">Impayé</span>
                <span class="text-2xl font-bold text-red-700">{{ st.totalUnpaid | number:'1.0-0' }} <span class="text-sm font-normal text-red-600/70">XOF</span></span>
              </div>
            </div>

            <!-- UNPAID ALERT BANNER -->
            @if (st.totalUnpaid > 0) {
              <div class="bg-red-600 text-white p-4 rounded-xl mb-6 shadow-sm flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <span class="material-icons">warning</span>
                  <div>
                    <h3 class="font-bold">Vous avez des factures impayées — Total : {{ st.totalUnpaid | number:'1.0-0' }} XOF</h3>
                    <p class="text-sm text-red-100">Régularisez votre situation pour éviter le blocage de votre compte.</p>
                  </div>
                </div>
                <button 
                  (click)="setStatusFilter('UNPAID')"
                  class="text-sm font-bold bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-colors whitespace-nowrap">
                  Voir →
                </button>
              </div>
            }
          }

          <!-- FILTRES -->
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <div class="flex gap-2 overflow-x-auto pb-2 md:pb-0">
              <button 
                (click)="setStatusFilter('ALL')"
                [ngClass]="selectedStatus() === 'ALL' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
                class="px-4 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap">
                Toutes
              </button>
              <button 
                (click)="setStatusFilter('PAID')"
                [ngClass]="selectedStatus() === 'PAID' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200 border-transparent'"
                class="px-4 py-1.5 rounded-full text-sm font-medium border transition-colors whitespace-nowrap">
                Payées
              </button>
              <button 
                (click)="setStatusFilter('PENDING')"
                [ngClass]="selectedStatus() === 'PENDING' ? 'bg-amber-100 text-amber-800 border-amber-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200 border-transparent'"
                class="px-4 py-1.5 rounded-full text-sm font-medium border transition-colors whitespace-nowrap">
                En attente
              </button>
              <button 
                (click)="setStatusFilter('UNPAID')"
                [ngClass]="selectedStatus() === 'UNPAID' ? 'bg-red-100 text-red-800 border-red-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200 border-transparent'"
                class="px-4 py-1.5 rounded-full text-sm font-medium border transition-colors whitespace-nowrap">
                Impayées
              </button>
              <button 
                (click)="setStatusFilter('VALIDATING')"
                [ngClass]="selectedStatus() === 'VALIDATING' ? 'bg-blue-100 text-blue-800 border-blue-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200 border-transparent'"
                class="px-4 py-1.5 rounded-full text-sm font-medium border transition-colors whitespace-nowrap">
                En vérification
              </button>
            </div>
            
            <div class="relative w-full md:w-64 flex-shrink-0">
              <span class="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-[18px]">search</span>
              <input 
                type="text" 
                [(ngModel)]="searchRef"
                placeholder="Rechercher (N° ou Salle)..."
                class="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
              >
            </div>
          </div>

          <!-- INVOICE CARDS LIST -->
          <div class="space-y-3">
            @for (invoice of filteredInvoices(); track invoice.id) {
              <div 
                class="bg-white rounded-xl p-4 md:p-5 shadow-sm border border-gray-200 border-l-4 hover:shadow-md transition-shadow"
                [ngClass]="{
                  'border-l-emerald-500': invoice.paymentStatus === 'PAID',
                  'border-l-amber-500': invoice.paymentStatus === 'PENDING',
                  'border-l-red-500': invoice.paymentStatus === 'UNPAID',
                  'border-l-blue-500': invoice.paymentStatus === 'VALIDATING'
                }">
                
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <!-- Left: Info -->
                  <div class="flex-1">
                    <div class="flex items-center gap-3 mb-1">
                      <span class="font-mono text-sm font-bold text-gray-900">{{ invoice.number }}</span>
                      <a [routerLink]="['/client/reservations', invoice.reservationReference]" class="text-amber-600 hover:text-amber-700 text-xs font-medium hover:underline flex items-center">
                        Réservation {{ invoice.reservationReference }}
                        <span class="material-icons text-[14px]">arrow_forward</span>
                      </a>
                    </div>
                    <div class="text-sm font-medium text-gray-800 mb-0.5">{{ invoice.roomName }} — {{ invoice.eventDate | date:'dd/MM/yyyy' }}</div>
                    <div class="text-xs text-gray-500">Émise le {{ invoice.emittedAt | date:'dd/MM/yyyy' }}</div>
                  </div>

                  <!-- Center: Payment Info -->
                  <div class="hidden md:flex flex-col items-center justify-center px-6 border-x border-gray-100 min-w-[160px]">
                    <div class="text-xs text-gray-500 mb-1">Mode de règlement</div>
                    <div class="text-sm font-medium text-gray-700 bg-gray-100 px-2 py-1 rounded">
                      {{ invoice.paymentMethod === 'SUR_PLACE' ? 'Sur place' : 'Chèque' }}
                    </div>
                  </div>

                  <!-- Right: Amount & Actions -->
                  <div class="flex flex-col md:items-end justify-between min-w-[200px]">
                    <div class="flex items-center justify-between md:justify-end w-full gap-4 mb-3">
                      <!-- Mobile Only Mode -->
                      <div class="md:hidden text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                        {{ invoice.paymentMethod === 'SUR_PLACE' ? 'Sur place' : 'Chèque' }}
                      </div>
                      
                      <div class="text-xl font-bold font-display text-gray-900">
                        {{ invoice.amount | number:'1.0-0' }} <span class="text-sm text-gray-500">XOF</span>
                      </div>
                    </div>
                    
                    <div class="flex flex-wrap items-center justify-between md:justify-end w-full gap-2">
                      <!-- Status Badge -->
                      <span 
                        class="inline-flex items-center px-2 py-1 rounded-md text-xs font-bold mr-2"
                        [ngClass]="{
                          'bg-emerald-50 text-emerald-700 border border-emerald-200': invoice.paymentStatus === 'PAID',
                          'bg-amber-50 text-amber-700 border border-amber-200': invoice.paymentStatus === 'PENDING',
                          'bg-red-50 text-red-700 border border-red-200': invoice.paymentStatus === 'UNPAID',
                          'bg-blue-50 text-blue-700 border border-blue-200': invoice.paymentStatus === 'VALIDATING'
                        }">
                        @switch (invoice.paymentStatus) {
                          @case ('PAID') { Payée }
                          @case ('PENDING') { En attente }
                          @case ('UNPAID') { Impayée }
                          @case ('VALIDATING') { En vérification }
                        }
                      </span>

                      <div class="flex gap-2">
                        <a [routerLink]="['/client/facture', invoice.id]" class="text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1">
                          <span class="material-icons text-[14px]">visibility</span>
                          Voir
                        </a>

                        @if (invoice.paymentStatus === 'PAID' && invoice.pdfUrl) {
                          <button 
                            (click)="downloadPdf(invoice.id)"
                            [disabled]="isDownloading() === invoice.id"
                            class="text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 disabled:opacity-50">
                            @if (isDownloading() === invoice.id) {
                              <span class="material-icons animate-spin text-[14px]">refresh</span>
                            } @else {
                              <span class="material-icons text-[14px]">file_download</span>
                            }
                            PDF
                          </button>
                        } @else if (invoice.paymentStatus === 'UNPAID') {
                          <a href="mailto:admin@sallesconnect.com" class="text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1">
                            <span class="material-icons text-[14px]">support_agent</span>
                            Contact
                          </a>
                        }
                      </div>
                    </div>
                  </div>
                </div>

                <!-- UNPAID Details -->
                @if (invoice.paymentStatus === 'UNPAID' && invoice.reminderCount) {
                  <div class="mt-4 pt-3 border-t border-gray-100">
                    <div class="bg-red-50 text-red-800 text-xs p-2 rounded-lg flex items-center gap-2">
                      <span class="material-icons text-[16px] text-red-500">notification_important</span>
                      <strong>Relance {{ invoice.reminderCount }}/2</strong>
                      <span class="text-red-700/80 ml-auto">Régularisation requise d'urgence.</span>
                    </div>
                  </div>
                }
              </div>
            } @empty {
              <!-- EMPTY STATE -->
              <div class="bg-white border border-gray-200 rounded-xl p-12 text-center">
                <div class="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span class="material-icons text-gray-400 text-3xl">receipt_long</span>
                </div>
                <h3 class="text-lg font-bold text-gray-900 mb-1">Aucune facture trouvée</h3>
                <p class="text-sm text-gray-500">
                  @if (selectedStatus() !== 'ALL' || searchRef()) {
                    Aucune facture ne correspond à vos critères de recherche.
                  } @else {
                    Vous n'avez pas encore de facture. Elles apparaîtront ici après vos réservations.
                  }
                </p>
                @if (selectedStatus() !== 'ALL' || searchRef()) {
                  <button 
                    (click)="resetFilters()"
                    class="mt-4 text-sm font-bold text-amber-600 hover:text-amber-700">
                    Réinitialiser les filtres
                  </button>
                }
              </div>
            }
          </div>

        }
      </main>
    </div>
  `
})
export class ClientInvoicesPageComponent implements OnInit {
  route = inject(ActivatedRoute);
  invoiceService = inject(InvoiceService);
  toastService = inject(ToastService);

  invoices = signal<ClientInvoice[]>([]);
  stats = signal<InvoiceStats | null>(null);
  isLoading = signal(true);
  isDownloading = signal<string | null>(null);

  selectedStatus = signal<InvoiceFilterStatus>('ALL');
  searchRef = signal('');

  filteredInvoices = computed(() => {
    let result = this.invoices();
    const status = this.selectedStatus();
    const search = this.searchRef().toLowerCase().trim();

    if (status !== 'ALL') {
      result = result.filter(inv => inv.paymentStatus === status);
    }

    if (search) {
      result = result.filter(inv => 
        inv.number.toLowerCase().includes(search) || 
        inv.roomName.toLowerCase().includes(search) ||
        inv.reservationReference.toLowerCase().includes(search)
      );
    }

    return result;
  });

  ngOnInit() {
    // Check if filter is passed in query params
    const filterParam = this.route.snapshot.queryParamMap.get('filter');
    if (filterParam && ['ALL', 'PENDING', 'PAID', 'UNPAID', 'VALIDATING'].includes(filterParam)) {
      this.selectedStatus.set(filterParam as InvoiceFilterStatus);
    }
    
    this.loadInvoices();
  }

  loadInvoices() {
    this.isLoading.set(true);
    this.invoiceService.getMyInvoices().subscribe({
      next: (data) => {
        this.invoices.set(data.invoices);
        this.stats.set(data.stats);
        this.isLoading.set(false);
      },
      error: () => {
        this.toastService.error('Erreur', 'Impossible de charger vos factures.');
        this.isLoading.set(false);
      }
    });
  }

  setStatusFilter(status: InvoiceFilterStatus) {
    this.selectedStatus.set(status);
  }

  resetFilters() {
    this.selectedStatus.set('ALL');
    this.searchRef.set('');
  }

  downloadPdf(id: string) {
    if (this.isDownloading()) return;

    this.isDownloading.set(id);
    this.invoiceService.getPdfUrl(id).subscribe({
      next: (url) => {
        window.open(url, '_blank');
        this.isDownloading.set(null);
      },
      error: () => {
        this.toastService.error('Erreur', 'Impossible de télécharger la facture.');
        this.isDownloading.set(null);
      }
    });
  }
}
