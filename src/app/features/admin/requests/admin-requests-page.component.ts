import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AdminSidebarComponent } from '../../../shared/components/admin-sidebar/admin-sidebar.component';
import { AdminService, AdminReservation, ReservationFilter } from '../../../core/services/admin.service';
import { ToastService } from '../../../core/services/toast.service';

interface RejectModalState {
  isOpen: boolean;
  reservationId: string;
  reference: string;
  reason: string;
}

@Component({
  selector: 'app-admin-requests-page',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, AdminSidebarComponent],
  template: `
    <div class="min-h-screen bg-gray-50 flex">
      <!-- Sidebar -->
      <app-admin-sidebar></app-admin-sidebar>

      <!-- Main Content -->
      <main class="flex-1 ml-64 p-8 overflow-auto">
        <!-- Header -->
        <div class="mb-6 flex items-end justify-between">
          <div>
            <h2 class="text-3xl font-bold font-display text-gray-900 tracking-tight">Demandes de réservation</h2>
            <p class="text-gray-500 mt-1">{{ total() }} demandes trouvées</p>
          </div>
        </div>

        <!-- Filtres -->
        <div class="bg-white rounded-xl border border-gray-200 shadow-sm p-4 mb-6 flex flex-wrap items-center gap-3">
          <input 
            type="text" 
            [(ngModel)]="filters().search" 
            (ngModelChange)="onFilterChange()"
            placeholder="Rechercher (référence, nom...)" 
            class="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-amber-500 focus:border-amber-500 w-64">
            
          <select 
            [(ngModel)]="filters().status" 
            (ngModelChange)="onFilterChange()"
            class="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-amber-500 focus:border-amber-500">
            <option value="all">Tous les statuts</option>
            <option value="PENDING_APPROVAL">En attente d'approbation</option>
            <option value="APPROVED">Approuvées</option>
            <option value="REJECTED">Rejetées</option>
            <option value="CANCELLED">Annulées</option>
            <option value="COMPLETED">Terminées</option>
          </select>
          
          <input 
            type="date" 
            [(ngModel)]="filters().startDate" 
            (ngModelChange)="onFilterChange()"
            class="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-amber-500 focus:border-amber-500">
            
          <input 
            type="date" 
            [(ngModel)]="filters().endDate" 
            (ngModelChange)="onFilterChange()"
            class="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-amber-500 focus:border-amber-500">
            
          <select 
            [(ngModel)]="filters().room" 
            (ngModelChange)="onFilterChange()"
            class="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-amber-500 focus:border-amber-500">
            <option value="all">Toutes les salles</option>
            <option value="petit-format-a">Petit Format A</option>
            <option value="petit-format-b">Petit Format B</option>
            <option value="grand-format">Grand Format</option>
          </select>

          <button (click)="resetFilters()" class="text-sm font-medium text-amber-600 hover:text-amber-700 underline decoration-amber-600/30 underline-offset-2 ml-auto">
            Réinitialiser
          </button>
        </div>

        <!-- Table -->
        <div class="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          @if (isLoading()) {
            <div class="p-8 flex justify-center">
              <span class="material-icons animate-spin text-amber-500 text-4xl">refresh</span>
            </div>
          } @else if (reservations().length === 0) {
            <div class="p-12 text-center">
              <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span class="material-icons text-gray-400 text-3xl">inbox</span>
              </div>
              <h3 class="text-lg font-bold text-gray-900 mb-1">Aucune demande trouvée</h3>
              <p class="text-gray-500 text-sm">Modifiez vos filtres pour voir d'autres résultats.</p>
            </div>
          } @else {
            <div class="overflow-x-auto">
              <table class="w-full text-sm text-left whitespace-nowrap">
                <thead class="bg-gray-50 border-b border-gray-200 text-gray-500 font-medium">
                  <tr>
                    <th class="px-4 py-3">Référence</th>
                    <th class="px-4 py-3">Utilisateur</th>
                    <th class="px-4 py-3">Salle</th>
                    <th class="px-4 py-3">Date événement</th>
                    <th class="px-4 py-3">Durée</th>
                    <th class="px-4 py-3 text-right">Montant</th>
                    <th class="px-4 py-3">Soumis le</th>
                    <th class="px-4 py-3">Expire le</th>
                    <th class="px-4 py-3">Statut</th>
                    <th class="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-100">
                  @for (res of reservations(); track res.id) {
                    <tr class="hover:bg-gray-50 transition-colors"
                        [class.border-l-4]="true"
                        [class.border-l-amber-500]="res.isExpiringSoon && res.status === 'PENDING_APPROVAL'"
                        [class.border-l-transparent]="!(res.isExpiringSoon && res.status === 'PENDING_APPROVAL')"
                        [class.bg-amber-50]="res.isExpiringSoon && res.status === 'PENDING_APPROVAL'">
                      
                      <td class="px-4 py-3 font-mono text-xs text-gray-600">{{ res.reference }}</td>
                      <td class="px-4 py-3">
                        <div class="font-medium text-gray-900">{{ res.userName }}</div>
                        <div class="text-xs text-gray-500">{{ res.userEmail }}</div>
                      </td>
                      <td class="px-4 py-3 text-gray-700">{{ res.roomName }}</td>
                      <td class="px-4 py-3 text-gray-700">{{ res.startDate | date:'dd/MM/yyyy' }}</td>
                      <td class="px-4 py-3 text-gray-700">{{ res.duration }}h</td>
                      <td class="px-4 py-3 text-right font-medium text-gray-900">{{ res.totalPrice | number:'1.0-0' }} XOF</td>
                      <td class="px-4 py-3 text-gray-500">{{ res.submittedAt | date:'dd/MM/yy' }}</td>
                      <td class="px-4 py-3">
                        @if (res.status === 'PENDING_APPROVAL') {
                          @if (res.daysUntilExpiry <= 2) {
                            <span class="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-bold bg-red-100 text-red-700">
                              J-{{ Math.max(0, res.daysUntilExpiry) }}
                            </span>
                          } @else {
                            <span class="text-gray-500">{{ res.expiresAt | date:'dd/MM/yy' }}</span>
                          }
                        } @else {
                          <span class="text-gray-400">-</span>
                        }
                      </td>
                      <td class="px-4 py-3">
                        <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                              [ngClass]="{
                                'bg-amber-100 text-amber-800': res.status === 'PENDING_APPROVAL',
                                'bg-emerald-100 text-emerald-800': res.status === 'APPROVED' || res.status === 'COMPLETED',
                                'bg-red-100 text-red-800': res.status === 'REJECTED' || res.status === 'CANCELLED'
                              }">
                          {{ res.status }}
                        </span>
                      </td>
                      <td class="px-4 py-3 text-right space-x-2">
                        @if (res.status === 'PENDING_APPROVAL') {
                          <button (click)="approveReservation(res.id)" class="inline-flex items-center gap-1 px-2 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded text-xs font-bold transition-colors">
                            <span class="material-icons text-[14px]">check</span> Approuver
                          </button>
                          <button (click)="openRejectModal(res.id, res.reference)" class="inline-flex items-center gap-1 px-2 py-1 bg-white text-red-600 hover:bg-red-50 border border-red-200 rounded text-xs font-medium transition-colors">
                            <span class="material-icons text-[14px]">close</span> Rejeter
                          </button>
                        } @else {
                          <a [routerLink]="['/admin/demandes', res.id]" class="inline-flex items-center justify-center p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded transition-colors">
                            <span class="material-icons text-[18px]">visibility</span>
                          </a>
                        }
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>

            <!-- Pagination -->
            <div class="px-4 py-3 border-t border-gray-200 flex items-center justify-between">
              <p class="text-sm text-gray-500">
                Page {{ currentPage() }} sur {{ totalPages() }}
              </p>
              <div class="flex items-center gap-1">
                <button 
                  [disabled]="currentPage() === 1"
                  (click)="goToPage(currentPage() - 1)"
                  class="p-1 rounded text-gray-500 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed">
                  <span class="material-icons">chevron_left</span>
                </button>
                <button 
                  [disabled]="currentPage() === totalPages() || totalPages() === 0"
                  (click)="goToPage(currentPage() + 1)"
                  class="p-1 rounded text-gray-500 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed">
                  <span class="material-icons">chevron_right</span>
                </button>
              </div>
            </div>
          }
        </div>
      </main>

      <!-- Modal de Rejet -->
      @if (showRejectModal().isOpen) {
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <!-- Backdrop -->
          <div class="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" (click)="closeModal()"></div>
          
          <!-- Modal -->
          <div class="relative bg-white rounded-2xl shadow-xl max-w-md w-full p-6 animate-in fade-in zoom-in-95 duration-200">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-lg font-bold text-gray-900">Rejeter #{{ showRejectModal().reference }}</h3>
              <button (click)="closeModal()" class="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 transition-colors">
                <span class="material-icons text-[20px]">close</span>
              </button>
            </div>
            
            <div class="mb-6">
              <label class="block text-sm font-medium text-gray-700 mb-2">Motif du rejet (obligatoire)</label>
              <textarea 
                [(ngModel)]="rejectReason"
                rows="4" 
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm resize-none"
                placeholder="Veuillez expliquer pourquoi cette demande est rejetée..."></textarea>
              <p class="text-xs text-gray-500 mt-2">Ce message sera envoyé à l'utilisateur.</p>
            </div>
            
            <div class="flex justify-end gap-3">
              <button (click)="closeModal()" class="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                Annuler
              </button>
              <button 
                (click)="submitRejection()" 
                [disabled]="rejectReason().length < 10 || isSubmitting()"
                class="px-4 py-2 text-sm font-bold bg-red-600 text-white rounded-lg hover:bg-red-700 focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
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
export class AdminRequestsPageComponent implements OnInit {
  adminService = inject(AdminService);
  toastService = inject(ToastService);
  Math = Math;

  reservations = signal<AdminReservation[]>([]);
  total = signal(0);
  currentPage = signal(1);
  totalPages = signal(1);
  isLoading = signal(true);
  isSubmitting = signal(false);

  filters = signal<ReservationFilter>({
    status: 'all',
    search: '',
    startDate: '',
    endDate: '',
    room: 'all'
  });

  showRejectModal = signal<RejectModalState>({
    isOpen: false,
    reservationId: '',
    reference: '',
    reason: ''
  });
  rejectReason = signal('');

  ngOnInit() {
    this.loadReservations();
  }

  loadReservations() {
    this.isLoading.set(true);
    this.adminService.getReservations(this.filters(), this.currentPage()).subscribe({
      next: (response) => {
        this.reservations.set(response.data);
        this.total.set(response.total);
        this.currentPage.set(response.page);
        this.totalPages.set(response.totalPages);
        this.isLoading.set(false);
      },
      error: () => {
        this.toastService.error('Erreur', 'Impossible de charger les demandes');
        this.isLoading.set(false);
      }
    });
  }

  onFilterChange() {
    this.currentPage.set(1);
    this.loadReservations();
  }

  resetFilters() {
    this.filters.set({
      status: 'all',
      search: '',
      startDate: '',
      endDate: '',
      room: 'all'
    });
    this.onFilterChange();
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
      this.loadReservations();
    }
  }

  approveReservation(id: string) {
    if (!confirm('Êtes-vous sûr de vouloir approuver cette demande ?')) return;
    
    this.isLoading.set(true);
    this.adminService.approveReservation(id).subscribe({
      next: () => {
        this.toastService.success('Succès', 'Demande approuvée avec succès');
        this.loadReservations();
      },
      error: () => {
        this.toastService.error('Erreur', 'Impossible d\'approuver la demande');
        this.isLoading.set(false);
      }
    });
  }

  openRejectModal(id: string, reference: string) {
    this.rejectReason.set('');
    this.showRejectModal.set({
      isOpen: true,
      reservationId: id,
      reference: reference,
      reason: ''
    });
  }

  closeModal() {
    this.showRejectModal.set({ isOpen: false, reservationId: '', reference: '', reason: '' });
  }

  submitRejection() {
    if (this.rejectReason().length < 10) return;
    
    this.isSubmitting.set(true);
    this.adminService.rejectReservation(this.showRejectModal().reservationId, this.rejectReason()).subscribe({
      next: () => {
        this.toastService.success('Succès', 'Demande rejetée avec succès');
        this.isSubmitting.set(false);
        this.closeModal();
        this.loadReservations();
      },
      error: () => {
        this.toastService.error('Erreur', 'Impossible de rejeter la demande');
        this.isSubmitting.set(false);
      }
    });
  }
}
