import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule, DecimalPipe, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AdminSidebarComponent } from '../../../shared/components/admin-sidebar/admin-sidebar.component';
import { AdminService, PendingPayment, UnpaidInvoice } from '../../../core/services/admin.service';
import { UserService } from '../../../core/services/user.service';
import { ToastService } from '../../../core/services/toast.service';

interface DocModalState {
  isOpen: boolean;
  url: string;
}

interface RejectModalState {
  isOpen: boolean;
  paymentId: string;
}

@Component({
  selector: 'app-admin-payments-page',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, AdminSidebarComponent],
  template: `
    <div class="min-h-screen bg-gray-50 flex">
      <!-- Sidebar -->
      <app-admin-sidebar></app-admin-sidebar>

      <!-- Main Content -->
      <main class="flex-1 ml-64 p-8 overflow-auto">
        <!-- Header -->
        <div class="mb-6">
          <h2 class="text-3xl font-bold font-display text-gray-900 tracking-tight">Paiements et Facturation</h2>
        </div>

        <!-- Tabs -->
        <div class="bg-white rounded-xl border border-gray-200 shadow-sm mb-6 flex p-1">
          <button 
            (click)="activeTab.set('cheques')"
            [class.bg-amber-50]="activeTab() === 'cheques'"
            [class.text-amber-700]="activeTab() === 'cheques'"
            [class.text-gray-600]="activeTab() !== 'cheques'"
            [class.hover:bg-gray-50]="activeTab() !== 'cheques'"
            class="flex-1 px-4 py-2 text-sm font-bold rounded-lg transition-colors">
            Chèques à valider ({{ pendingPayments().length }})
          </button>
          <button 
            (click)="activeTab.set('impayes')"
            [class.bg-red-50]="activeTab() === 'impayes'"
            [class.text-red-700]="activeTab() === 'impayes'"
            [class.text-gray-600]="activeTab() !== 'impayes'"
            [class.hover:bg-gray-50]="activeTab() !== 'impayes'"
            class="flex-1 px-4 py-2 text-sm font-bold rounded-lg transition-colors">
            Impayés ({{ unpaidInvoices().length }})
          </button>
          <button 
            (click)="activeTab.set('tous')"
            [class.bg-gray-100]="activeTab() === 'tous'"
            [class.text-gray-900]="activeTab() === 'tous'"
            [class.text-gray-600]="activeTab() !== 'tous'"
            [class.hover:bg-gray-50]="activeTab() !== 'tous'"
            class="flex-1 px-4 py-2 text-sm font-bold rounded-lg transition-colors">
            Tous les paiements
          </button>
        </div>

        @if (isLoading()) {
          <div class="p-12 flex justify-center">
            <span class="material-icons animate-spin text-amber-500 text-4xl">refresh</span>
          </div>
        } @else {
          
          <!-- TAB: Chèques -->
          @if (activeTab() === 'cheques') {
            @if (pendingPayments().length === 0) {
              <div class="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
                <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span class="material-icons text-gray-400 text-3xl">check_circle</span>
                </div>
                <h3 class="text-lg font-bold text-gray-900 mb-1">Tout est à jour</h3>
                <p class="text-gray-500 text-sm">Aucun chèque en attente de validation.</p>
              </div>
            } @else {
              <div class="space-y-4">
                @for (payment of pendingPayments(); track payment.id) {
                  <div class="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
                    
                    <!-- HEADER ROW -->
                    <div class="flex items-start justify-between mb-4">
                      <div>
                        <p class="font-mono text-xs font-bold text-gray-500 mb-1">RÉF. RÉSERVATION: {{ payment.reservationReference }}</p>
                        <p class="font-bold text-lg text-gray-900">{{ payment.userName }}</p>
                        <p class="text-sm text-gray-500">{{ payment.userEmail }}</p>
                      </div>
                      <div class="text-right">
                        <p class="text-xl font-bold text-gray-900">{{ payment.amount | number:'1.0-0' }} XOF</p>
                        <p class="text-xs text-gray-500 mt-1">Soumis le {{ payment.submittedAt | date:'dd/MM/yyyy HH:mm' }}</p>
                      </div>
                    </div>

                    <!-- DOCUMENTS ROW -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
                      
                      <!-- Scan Chèque -->
                      <div class="border border-gray-200 rounded-lg p-3">
                        <div class="bg-gray-100 rounded h-32 flex items-center justify-center mb-3 group cursor-pointer overflow-hidden relative"
                             (click)="openDocModal(payment.id, 'cheque')">
                          <span class="material-icons text-gray-400 text-4xl group-hover:scale-110 transition-transform">receipt</span>
                          <div class="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors flex items-center justify-center">
                            <span class="opacity-0 group-hover:opacity-100 bg-white shadow-sm px-3 py-1.5 rounded-full text-xs font-bold text-gray-900 flex items-center gap-1 transition-opacity">
                              <span class="material-icons text-[16px]">visibility</span> Voir
                            </span>
                          </div>
                        </div>
                        <div class="flex items-center justify-between">
                          <div>
                            <p class="font-bold text-sm text-gray-900">Scan du chèque</p>
                            <p class="text-xs italic text-gray-400 mt-0.5">Accès journalisé dans AuditLog</p>
                          </div>
                          <button class="text-gray-400 hover:text-amber-600 p-1.5 rounded bg-gray-50 hover:bg-amber-50 transition-colors">
                            <span class="material-icons text-[18px]">download</span>
                          </button>
                        </div>
                      </div>

                      <!-- Scan Pièce Identité -->
                      <div class="border border-gray-200 rounded-lg p-3">
                        <div class="bg-gray-100 rounded h-32 flex items-center justify-center mb-3 group cursor-pointer overflow-hidden relative"
                             (click)="openDocModal(payment.id, 'id')">
                          <span class="material-icons text-gray-400 text-4xl group-hover:scale-110 transition-transform">badge</span>
                          <div class="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors flex items-center justify-center">
                            <span class="opacity-0 group-hover:opacity-100 bg-white shadow-sm px-3 py-1.5 rounded-full text-xs font-bold text-gray-900 flex items-center gap-1 transition-opacity">
                              <span class="material-icons text-[16px]">visibility</span> Voir
                            </span>
                          </div>
                        </div>
                        <div class="flex items-center justify-between">
                          <div>
                            <p class="font-bold text-sm text-gray-900">Pièce d'identité</p>
                            <p class="text-xs italic text-gray-400 mt-0.5">Accès journalisé dans AuditLog</p>
                          </div>
                          <button class="text-gray-400 hover:text-amber-600 p-1.5 rounded bg-gray-50 hover:bg-amber-50 transition-colors">
                            <span class="material-icons text-[18px]">download</span>
                          </button>
                        </div>
                      </div>

                    </div>

                    <!-- CHEQUE DETAILS BOX -->
                    @if (payment.chequeDetails) {
                      <div class="bg-gray-50 rounded-lg p-3 border border-gray-100 flex flex-wrap gap-4 items-center mb-4">
                        <div class="flex-1 min-w-[200px]">
                          <span class="text-xs text-gray-500 uppercase font-bold tracking-wider mr-2">Ordre:</span>
                          <span class="font-medium text-gray-900">{{ payment.chequeDetails.ordre }}</span>
                        </div>
                        <div class="flex-1 min-w-[150px]">
                          <span class="text-xs text-gray-500 uppercase font-bold tracking-wider mr-2">Banque:</span>
                          <span class="font-medium text-gray-900">{{ payment.chequeDetails.banque }}</span>
                        </div>
                        <div class="flex-1 min-w-[150px] flex items-center gap-2">
                          <span class="text-xs text-gray-500 uppercase font-bold tracking-wider">Montant lu:</span>
                          <span class="font-medium text-gray-900">{{ payment.chequeDetails.montant | number:'1.0-0' }} XOF</span>
                          @if (payment.chequeDetails.montant === payment.amount) {
                            <span class="material-icons text-emerald-500 text-[18px]" title="Le montant correspond à la facture">check_circle</span>
                          } @else {
                            <span class="material-icons text-amber-500 text-[18px]" title="Le montant est différent de la facture">warning</span>
                          }
                        </div>
                      </div>
                    }

                    <!-- ACTIONS -->
                    <div class="flex justify-end gap-3 pt-4 border-t border-gray-100">
                      <button 
                        (click)="openRejectDocModal(payment.id)"
                        class="px-4 py-2 border-2 border-red-200 text-red-600 hover:bg-red-50 rounded-lg text-sm font-bold transition-colors">
                        Rejeter les documents
                      </button>
                      <button 
                        (click)="validatePayment(payment.id)"
                        class="px-4 py-2 bg-emerald-500 text-white hover:bg-emerald-600 rounded-lg text-sm font-bold shadow-sm transition-colors flex items-center gap-2">
                        <span class="material-icons text-[18px]">verified</span> Valider le paiement
                      </button>
                    </div>

                  </div>
                }
              </div>
            }
          }

          <!-- TAB: Impayés -->
          @if (activeTab() === 'impayes') {
            <div class="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              @if (unpaidInvoices().length === 0) {
                <div class="p-12 text-center">
                  <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span class="material-icons text-gray-400 text-3xl">sentiment_satisfied</span>
                  </div>
                  <h3 class="text-lg font-bold text-gray-900 mb-1">Aucun impayé</h3>
                  <p class="text-gray-500 text-sm">Toutes les factures sont réglées.</p>
                </div>
              } @else {
                <div class="overflow-x-auto">
                  <table class="w-full text-sm text-left">
                    <thead class="bg-gray-50 border-b border-gray-200 text-gray-500 font-medium">
                      <tr>
                        <th class="px-4 py-3 whitespace-nowrap">Réf. Facture</th>
                        <th class="px-4 py-3 whitespace-nowrap">Utilisateur</th>
                        <th class="px-4 py-3 text-right whitespace-nowrap">Montant</th>
                        <th class="px-4 py-3 whitespace-nowrap">Date événement</th>
                        <th class="px-4 py-3 text-center whitespace-nowrap">Relances</th>
                        <th class="px-4 py-3 whitespace-nowrap">Statut Compte</th>
                        <th class="px-4 py-3 text-right whitespace-nowrap">Actions</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-100">
                      @for (invoice of unpaidInvoices(); track invoice.id) {
                        <tr class="hover:bg-gray-50 transition-colors">
                          <td class="px-4 py-3 font-mono text-xs text-gray-600">
                            <div>{{ invoice.reference }}</div>
                            <div class="text-[10px] text-gray-400 mt-0.5">Lié à: {{ invoice.reservationReference }}</div>
                          </td>
                          <td class="px-4 py-3">
                            <div class="font-medium text-gray-900">{{ invoice.userName }}</div>
                            <div class="text-xs text-gray-500">{{ invoice.userEmail }}</div>
                          </td>
                          <td class="px-4 py-3 text-right font-bold text-red-600">{{ invoice.amount | number:'1.0-0' }} XOF</td>
                          <td class="px-4 py-3 text-gray-700">{{ invoice.eventDate | date:'dd/MM/yyyy' }}</td>
                          <td class="px-4 py-3 text-center">
                            <div class="inline-flex items-center justify-center w-6 h-6 rounded-full bg-red-100 text-red-800 font-bold text-xs">
                              {{ invoice.reminderCount }}
                            </div>
                            @if (invoice.reminderCount > 0) {
                              <div class="text-[10px] text-gray-500 mt-1">Le {{ invoice.lastReminderAt | date:'dd/MM' }}</div>
                            }
                          </td>
                          <td class="px-4 py-3">
                            @if (invoice.accountStatus === 'BLOCKED') {
                              <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-bold bg-red-100 text-red-800">
                                <span class="material-icons text-[14px]">block</span> Bloqué
                              </span>
                            } @else {
                              <span class="inline-flex items-center px-2.5 py-1 rounded text-xs font-medium bg-emerald-100 text-emerald-800">
                                Actif
                              </span>
                            }
                          </td>
                          <td class="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                            @if (invoice.accountStatus === 'BLOCKED') {
                              <button (click)="unblockUser(invoice.userId)" class="inline-flex items-center gap-1 px-2 py-1 bg-white text-gray-700 hover:bg-gray-100 border border-gray-300 rounded text-xs font-medium transition-colors">
                                <span class="material-icons text-[14px]">lock_open</span> Débloquer
                              </button>
                            }
                            <button (click)="markAsPaid(invoice.id)" class="inline-flex items-center gap-1 px-2 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded text-xs font-bold transition-colors">
                              <span class="material-icons text-[14px]">check</span> Marquer payé
                            </button>
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              }
            </div>
          }

          <!-- TAB: Tous (Placeholder) -->
          @if (activeTab() === 'tous') {
            <div class="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
              <span class="material-icons text-gray-300 text-4xl mb-2">history</span>
              <p class="text-gray-500">Historique complet des paiements (À implémenter)</p>
            </div>
          }
        }
      </main>

      <!-- MODAL: Document Viewer -->
      @if (docModal().isOpen) {
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm animate-in fade-in duration-200">
          <div class="w-full max-w-4xl bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            <!-- Modal Header -->
            <div class="flex items-center justify-between p-4 border-b border-gray-100">
              <h3 class="font-bold text-gray-900">Visualisation du document</h3>
              <div class="flex items-center gap-2">
                <button class="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium">
                  <span class="material-icons text-[20px]">download</span> Télécharger
                </button>
                <div class="w-px h-6 bg-gray-200 mx-1"></div>
                <button (click)="closeDocModal()" class="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                  <span class="material-icons text-[20px]">close</span>
                </button>
              </div>
            </div>

            <!-- Audit Notice -->
            <div class="bg-amber-50 px-4 py-2 flex items-center gap-2 text-amber-800 border-b border-amber-100">
              <span class="material-icons text-[16px]">admin_panel_settings</span>
              <p class="text-xs font-medium">Cet accès est journalisé : {{ adminEmail }} — {{ now | date:'dd/MM/yyyy HH:mm:ss' }}</p>
            </div>

            <!-- Document Content (Placeholder Image) -->
            <div class="flex-1 overflow-auto bg-gray-100 flex items-center justify-center p-8 relative">
              <!-- Controls -->
              <div class="absolute bottom-4 right-4 flex bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
                <button class="p-2 hover:bg-gray-50 text-gray-600"><span class="material-icons">zoom_out</span></button>
                <div class="w-px bg-gray-200"></div>
                <button class="p-2 hover:bg-gray-50 text-gray-600"><span class="material-icons">zoom_in</span></button>
              </div>
              
              <img [src]="docModal().url" alt="Document" class="max-w-full max-h-full object-contain shadow-lg bg-white">
            </div>

          </div>
        </div>
      }

      <!-- MODAL: Rejet de document -->
      @if (rejectModal().isOpen) {
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" (click)="closeRejectDocModal()"></div>
          
          <div class="relative bg-white rounded-2xl shadow-xl max-w-md w-full p-6 animate-in fade-in zoom-in-95 duration-200">
            <h3 class="text-lg font-bold text-gray-900 mb-4">Rejeter les documents</h3>
            
            <div class="mb-6">
              <label class="block text-sm font-medium text-gray-700 mb-2">Motif du rejet (obligatoire)</label>
              <textarea 
                [(ngModel)]="rejectReason"
                rows="4" 
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 text-sm resize-none"
                placeholder="Ex: Scan illisible, montant incorrect..."></textarea>
              <p class="text-xs text-gray-500 mt-2 flex items-center gap-1">
                <span class="material-icons text-[14px]">info</span>
                L'utilisateur sera notifié par email.
              </p>
            </div>
            
            <div class="flex justify-end gap-3">
              <button (click)="closeRejectDocModal()" class="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                Annuler
              </button>
              <button 
                (click)="submitRejection()" 
                [disabled]="rejectReason().length < 5 || isSubmitting()"
                class="px-4 py-2 text-sm font-bold bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
                @if (isSubmitting()) { <span class="material-icons animate-spin text-[16px]">refresh</span> }
                Confirmer le rejet
              </button>
            </div>
          </div>
        </div>
      }

    </div>
  `
})
export class AdminPaymentsPageComponent implements OnInit {
  adminService = inject(AdminService);
  userService = inject(UserService);
  toastService = inject(ToastService);

  activeTab = signal<'cheques'|'impayes'|'tous'>('cheques');
  isLoading = signal(true);
  isSubmitting = signal(false);

  pendingPayments = signal<PendingPayment[]>([]);
  unpaidInvoices = signal<UnpaidInvoice[]>([]);

  // Modals state
  docModal = signal<DocModalState>({ isOpen: false, url: '' });
  rejectModal = signal<RejectModalState>({ isOpen: false, paymentId: '' });
  rejectReason = signal('');

  // Audit info
  adminEmail = 'admin@example.com';
  now = new Date();

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.isLoading.set(true);
    // Simulate parallel loading
    Promise.all([
      new Promise<void>(resolve => {
        this.adminService.getPendingPayments().subscribe({
          next: (data) => { this.pendingPayments.set(data); resolve(); },
          error: () => resolve()
        });
      }),
      new Promise<void>(resolve => {
        this.adminService.getUnpaidInvoices().subscribe({
          next: (data) => { this.unpaidInvoices.set(data); resolve(); },
          error: () => resolve()
        });
      })
    ]).then(() => {
      this.isLoading.set(false);
    });
  }

  // Chèques actions
  openDocModal(paymentId: string, docType: 'cheque' | 'id') {
    this.toastService.info('Audit', 'Journalisation de l\'accès au document...');
    this.adminService.logDocumentAccess(paymentId, docType).subscribe({
      next: (response) => {
        this.now = new Date(); // Update timestamp
        this.docModal.set({ isOpen: true, url: response.signedUrl });
      },
      error: () => {
        this.toastService.error('Erreur', "Impossible d'accéder au document");
      }
    });
  }

  closeDocModal() {
    this.docModal.set({ isOpen: false, url: '' });
  }

  validatePayment(id: string) {
    if (!confirm('Confirmez-vous la validation de ce paiement ?')) return;

    this.isLoading.set(true);
    this.adminService.validateCheque(id).subscribe({
      next: () => {
        this.toastService.success('Succès', 'Paiement validé avec succès. L\'événement a été enregistré dans AuditLog.');
        this.loadData();
      },
      error: () => {
        this.toastService.error('Erreur', 'Validation impossible');
        this.isLoading.set(false);
      }
    });
  }

  openRejectDocModal(id: string) {
    this.rejectReason.set('');
    this.rejectModal.set({ isOpen: true, paymentId: id });
  }

  closeRejectDocModal() {
    this.rejectModal.set({ isOpen: false, paymentId: '' });
  }

  submitRejection() {
    if (this.rejectReason().length < 5) return;

    this.isSubmitting.set(true);
    this.adminService.rejectDocuments(this.rejectModal().paymentId, this.rejectReason()).subscribe({
      next: () => {
        this.toastService.success('Succès', 'Documents rejetés. L\'utilisateur a été notifié.');
        this.isSubmitting.set(false);
        this.closeRejectDocModal();
        this.loadData();
      },
      error: () => {
        this.toastService.error('Erreur', 'Rejet impossible');
        this.isSubmitting.set(false);
      }
    });
  }

  // Impayés actions
  markAsPaid(id: string) {
    if (!confirm('Voulez-vous marquer cette facture comme réglée ?')) return;

    this.isLoading.set(true);
    this.adminService.markInvoicePaid(id).subscribe({
      next: () => {
        this.toastService.success('Succès', 'Facture marquée comme réglée');
        this.loadData();
      },
      error: () => {
        this.toastService.error('Erreur', 'Impossible de mettre à jour la facture');
        this.isLoading.set(false);
      }
    });
  }

  unblockUser(userId: string) {
    const reason = prompt('Raison du déblocage (optionnel):');
    if (reason === null) return; // cancelled

    this.isLoading.set(true);
    this.userService.unblockUser(userId, reason).subscribe({
      next: () => {
        this.toastService.success('Succès', 'Le compte utilisateur a été débloqué');
        this.loadData();
      },
      error: () => {
        this.toastService.error('Erreur', 'Impossible de débloquer l\'utilisateur');
        this.isLoading.set(false);
      }
    });
  }
}
