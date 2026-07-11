import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { UserService, BlockInfo } from '../../../core/services/user.service';
import { InvoiceService } from '../../../core/services/invoice.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-account-blocked-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="min-h-screen bg-gray-50 flex flex-col">
      <!-- NAVBAR -->
      <header class="bg-white border-b border-gray-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center shadow-sm">
              <span class="material-icons text-white text-[16px]">meeting_room</span>
            </div>
            <span class="text-xl font-bold font-display tracking-tight text-gray-900">WorkSpace Pro</span>
          </div>
          <a routerLink="/client/invoices" [queryParams]="{ filter: 'UNPAID' }" class="text-gray-500 hover:text-gray-900 transition-colors text-sm font-medium">
            Voir mes factures
          </a>
        </div>
      </header>

      <!-- CONTENU CENTRÉ -->
      <main class="flex-1 w-full max-w-xl mx-auto py-12 px-4 sm:px-6">
        @if (isLoading()) {
          <div class="flex flex-col items-center justify-center py-20">
            <span class="material-icons animate-spin text-amber-500 text-4xl mb-4">refresh</span>
            <p class="text-gray-500 font-medium">Chargement des informations...</p>
          </div>
        } @else if (blockInfo(); as info) {
          <div class="bg-white shadow-xl rounded-2xl p-6 md:p-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            <!-- ICÔNE PADLOCK -->
            <div class="flex justify-center mb-6">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" class="w-20 h-20 text-red-500" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
            </div>

            <div class="text-center mb-8">
              <h1 class="text-3xl font-bold font-display text-gray-900 tracking-tight mb-2">
                Votre compte est temporairement bloqué
              </h1>
              <p class="text-gray-500">
                Suite à des factures impayées non régularisées.
              </p>
            </div>

            <!-- MOTIF BOX -->
            <div class="bg-red-50 border border-red-200 rounded-xl p-5 mb-6">
              <h3 class="font-bold text-red-900 mb-3 flex items-center gap-2">
                <span class="material-icons text-red-500 text-[20px]">gavel</span>
                Motif de blocage :
              </h3>
              <div class="space-y-3 mb-4">
                @for (invoice of info.unpaidInvoices; track invoice.id) {
                  <div class="text-sm text-red-800 bg-white/60 p-3 rounded-lg border border-red-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <span class="font-bold block">Facture {{ invoice.invoiceNumber }} — {{ invoice.amount | number:'1.0-0' }} XOF</span>
                      <span class="text-red-700/80 text-xs">Événement du {{ invoice.eventDate | date:'dd/MM/yyyy' }}</span>
                    </div>
                    <button 
                      (click)="downloadInvoice(invoice.id)"
                      [disabled]="isDownloading() === invoice.id"
                      class="text-xs font-bold text-red-700 hover:text-red-900 bg-red-100 hover:bg-red-200 px-3 py-1.5 rounded-md transition-colors whitespace-nowrap self-start sm:self-auto flex items-center gap-1 disabled:opacity-50">
                      @if (isDownloading() === invoice.id) {
                        <span class="material-icons animate-spin text-[14px]">refresh</span>
                      } @else {
                        <span class="material-icons text-[14px]">file_download</span>
                      }
                      Télécharger
                    </button>
                  </div>
                }
              </div>
              <div class="text-sm text-red-800 border-t border-red-200/60 pt-3 flex flex-col sm:flex-row sm:justify-between gap-2">
                <span>Relances envoyées : <strong>{{ info.reminderCount }}/2</strong></span>
                <span>Blocage activé le : <strong>{{ info.blockedAt | date:'dd/MM/yyyy' }}</strong></span>
              </div>
            </div>

            <!-- IMPACT BOX -->
            <div class="bg-amber-50 border border-amber-300 rounded-xl p-4 mb-6">
              <h3 class="font-bold text-amber-900 mb-3 text-sm">Tant que votre situation n'est pas régularisée :</h3>
              <ul class="space-y-2 text-sm text-amber-800">
                <li class="flex items-center gap-2">
                  <span class="material-icons text-red-500 text-[18px]">cancel</span>
                  Nouvelles réservations impossibles
                </li>
                <li class="flex items-center gap-2">
                  <span class="material-icons text-red-500 text-[18px]">cancel</span>
                  Confirmations impossibles
                </li>
                <li class="flex items-center gap-2">
                  <span class="material-icons text-emerald-500 text-[18px]">check_circle</span>
                  Consultation réservations et factures toujours accessible
                </li>
              </ul>
            </div>

            <!-- HOW TO UNBLOCK -->
            <div class="mb-6">
              <h2 class="text-lg font-bold text-gray-900 mb-4 tracking-tight">Comment débloquer votre compte ?</h2>
              <div class="flex flex-col sm:flex-row gap-3">
                <div class="flex-1 bg-gray-50 border border-gray-100 p-4 rounded-xl flex items-start gap-3">
                  <div class="w-6 h-6 bg-gray-900 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">1</div>
                  <p class="text-sm text-gray-700 mt-0.5">Réglez le montant dû via virement ou sur place</p>
                </div>
                <div class="flex-1 bg-gray-50 border border-gray-100 p-4 rounded-xl flex items-start gap-3">
                  <div class="w-6 h-6 bg-gray-900 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">2</div>
                  <p class="text-sm text-gray-700 mt-0.5">Contactez l'administration avec preuve de paiement</p>
                </div>
                <div class="flex-1 bg-gray-50 border border-gray-100 p-4 rounded-xl flex items-start gap-3">
                  <div class="w-6 h-6 bg-amber-500 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">3</div>
                  <p class="text-sm text-gray-700 mt-0.5">L'admin valide et débloque votre compte</p>
                </div>
              </div>
            </div>

            <!-- CONTACT CARD -->
            <div class="bg-white border border-gray-200 rounded-xl p-5 mb-8 flex flex-col sm:flex-row items-center sm:justify-between gap-4">
              <div>
                <h3 class="font-bold text-gray-900 mb-1">Contactez l'administration :</h3>
                <p class="text-xs text-gray-500 mb-2">Lun-Ven, 08h00 - 18h00</p>
                <div class="flex flex-col gap-1">
                  <a href="mailto:admin@sallesconnect.com" class="text-sm font-medium text-amber-600 hover:text-amber-700 flex items-center gap-2">
                    <span class="material-icons text-[16px]">email</span>
                    admin@sallesconnect.com
                  </a>
                  <a href="tel:+2250123456789" class="text-sm font-medium text-gray-600 hover:text-gray-900 flex items-center gap-2">
                    <span class="material-icons text-[16px]">phone</span>
                    +225 01 23 45 67 89
                  </a>
                </div>
              </div>
              <div class="w-full sm:w-auto">
                <a routerLink="/client/invoices" [queryParams]="{ filter: 'UNPAID' }" class="w-full sm:w-auto inline-flex justify-center items-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-white bg-amber-500 hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-colors">
                  Voir mes factures impayées
                </a>
              </div>
            </div>
            
            <!-- FOOTER NOTE -->
            <div class="text-center">
              <p class="text-xs text-gray-500 font-mono mb-1">Référence compte : {{ info.accountReference }}</p>
              <p class="text-xs text-gray-400">Communiquez cette référence lors de votre contact avec l'administration.</p>
            </div>

          </div>
        }
      </main>
    </div>
  `
})
export class AccountBlockedPageComponent implements OnInit {
  router = inject(Router);
  userService = inject(UserService);
  invoiceService = inject(InvoiceService);
  toastService = inject(ToastService);

  blockInfo = signal<BlockInfo | null>(null);
  isLoading = signal(true);
  isDownloading = signal<string | null>(null);

  ngOnInit() {
    this.userService.getBlockInfo().subscribe({
      next: (data) => {
        if (!data) {
          // If no block info (active account), redirect
          this.router.navigate(['/client/dashboard']);
        } else {
          this.blockInfo.set(data);
        }
        this.isLoading.set(false);
      },
      error: () => {
        this.toastService.error('Erreur', 'Impossible de vérifier le statut de votre compte.');
        this.isLoading.set(false);
      }
    });
  }

  downloadInvoice(id: string) {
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
