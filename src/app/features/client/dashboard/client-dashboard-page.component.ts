import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router, RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { AppNavbarComponent } from '../../../shared/components/navbar/app-navbar.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { XofPipe } from '../../../shared/pipes/xof.pipe';
import { ReservationService, Reservation, ReservationStatus } from '../../../core/services/reservation.service';
import { UserService, DashboardUser } from '../../../core/services/user.service';
import { ToastService } from '../../../core/services/toast.service';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';

@Component({
  selector: 'app-client-dashboard-page',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterOutlet, FormsModule, AppNavbarComponent, StatusBadgeComponent, EmptyStateComponent, XofPipe, SkeletonComponent],
  template: `
    <app-navbar></app-navbar>

    <!-- Alerte Pénalité -->
    @if (user()?.pendingPenalty && !dismissPenaltyBanner()) {
      <div class="bg-amber-100 border-b border-amber-400 p-4 relative z-0">
        <div class="max-w-7xl mx-auto flex items-start sm:items-center justify-between gap-4">
          <div class="flex items-center gap-3">
            <span class="material-icons text-amber-600">warning</span>
            <p class="text-sm font-medium text-amber-800">
              Vous avez une pénalité de 10% en attente sur votre prochaine réservation.
              <a routerLink="/politique" class="underline hover:text-amber-900 ml-1">En savoir plus</a>
            </p>
          </div>
          <button (click)="hidePenaltyBanner()" class="text-amber-600 hover:text-amber-800 transition-colors">
            <span class="material-icons text-xl">close</span>
          </button>
        </div>
      </div>
    }

    <!-- Alerte Compte Bloqué -->
    @if (user()?.accountStatus === 'BLOCKED') {
      <div class="bg-red-100 border-b border-red-400 p-4 relative z-0">
        <div class="max-w-7xl mx-auto flex items-center gap-3">
          <span class="material-icons text-red-600">block</span>
          <p class="text-sm font-medium text-red-800">
            Votre compte est bloqué. Régularisez vos impayés pour pouvoir effectuer de nouvelles réservations.
            <a routerLink="/mon-espace/factures" class="underline font-bold hover:text-red-900 ml-2">Voir mes factures &rarr;</a>
          </p>
        </div>
      </div>
    }

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- En-tête -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold font-display text-gray-900">Bonjour, {{ user()?.firstName || '...' }}</h1>
        <p class="text-gray-500 mt-1">Gérez vos réservations, factures et profil depuis votre espace personnel.</p>
      </div>

      <!-- Navigation Onglets -->
      <div class="border-b border-gray-200 mb-8 overflow-x-auto">
        <nav class="flex space-x-8 min-w-max" aria-label="Tabs">
          <button 
            (click)="activeTab.set('reservations')"
            class="whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors"
            [ngClass]="activeTab() === 'reservations' ? 'border-amber-500 text-amber-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'">
            Mes réservations
          </button>
          <button 
            (click)="activeTab.set('factures')"
            class="whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors"
            [ngClass]="activeTab() === 'factures' ? 'border-amber-500 text-amber-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'">
            Mes factures
          </button>
          <button 
            (click)="activeTab.set('profil')"
            class="whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors"
            [ngClass]="activeTab() === 'profil' ? 'border-amber-500 text-amber-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'">
            Mon profil
          </button>
        </nav>
      </div>

      <!-- Contenu Tab Réservations -->
      @if (activeTab() === 'reservations') {
        <div>
          <!-- Header Tab Réservations -->
          <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <h2 class="text-xl font-bold text-gray-900">Vos réservations</h2>
            
            <a routerLink="/salles" class="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-bold rounded-lg text-slate-900 bg-amber-500 hover:bg-amber-400 transition-colors shadow-sm">
              <span class="material-icons text-[18px] mr-2">add</span>
              Nouvelle réservation
            </a>
          </div>

          <!-- Filtres -->
          <div class="bg-gray-50 p-4 rounded-xl border border-gray-200 mb-6 flex flex-col sm:flex-row gap-4">
            <div class="flex-1">
              <div class="relative">
                <span class="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-[20px]">search</span>
                <input 
                  type="text" 
                  [ngModel]="searchRef()" 
                  (ngModelChange)="searchRef.set($event)"
                  placeholder="Rechercher par référence..." 
                  class="w-full pl-10 pr-4 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-shadow">
              </div>
            </div>
            <div class="w-full sm:w-64">
              <select 
                [ngModel]="selectedStatus()" 
                (ngModelChange)="selectedStatus.set($event)"
                class="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-shadow">
                <option value="all">Tous les statuts</option>
                <option value="PENDING_APPROVAL">En attente</option>
                <option value="APPROVED">Approuvées (à confirmer)</option>
                <option value="CONFIRMED">Confirmées</option>
                <option value="REJECTED">Rejetées</option>
                <option value="CANCELLED">Annulées</option>
              </select>
            </div>
          </div>

          <!-- Liste Réservations -->
          @if (isLoading()) {
            <!-- Skeleton Loader -->
            <div class="space-y-4">
              <app-skeleton type="reservation-card" [count]="3"></app-skeleton>
            </div>
          } @else if (error()) {
            <div class="bg-red-50 border border-red-300 rounded-xl p-6 text-center">
              <p class="text-red-700 mb-4">{{ error() }}</p>
              <button (click)="retry()" class="bg-red-600 text-white px-4 py-2 rounded-lg">
                🔄 Réessayer
              </button>
            </div>
          } @else if (isEmpty()) {
            <app-empty-state [type]="searchRef() || selectedStatus() !== 'all' ? 'no-results' : 'no-reservations'"></app-empty-state>
          } @else {
            <div class="space-y-4">
                @for (reservation of filteredReservations(); track reservation.id) {
                  <div class="bg-white rounded-xl p-5 border shadow-sm hover:shadow-md transition-shadow flex flex-col gap-4 border-l-4"
                       [ngClass]="{
                         'border-amber-500 border-t-gray-100 border-r-gray-100 border-b-gray-100': reservation.status === 'PENDING_APPROVAL',
                         'border-blue-500 border-t-gray-100 border-r-gray-100 border-b-gray-100': reservation.status === 'APPROVED',
                         'border-green-500 border-t-gray-100 border-r-gray-100 border-b-gray-100': reservation.status === 'CONFIRMED',
                         'border-red-500 border-t-gray-100 border-r-gray-100 border-b-gray-100': reservation.status === 'REJECTED',
                         'border-gray-400 border-t-gray-100 border-r-gray-100 border-b-gray-100': reservation.status === 'CANCELLED'
                       }">
                    
                    <div class="flex flex-col sm:flex-row justify-between items-start gap-4">
                      <!-- Gauche -->
                      <div>
                        <p class="font-mono text-sm text-gray-500 mb-1">#{{ reservation.reference }}</p>
                        <h3 class="font-bold text-gray-900 text-lg">{{ reservation.roomName }}</h3>
                        <div class="text-sm text-gray-600 mt-1 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                          <span class="flex items-center"><span class="material-icons text-[16px] mr-1">calendar_today</span> {{ reservation.startDate | date:'dd MMM yyyy' }}</span>
                          <span class="hidden sm:inline">&bull;</span>
                          <span class="flex items-center"><span class="material-icons text-[16px] mr-1">schedule</span> {{ reservation.startDate | date:'HH:mm' }} - {{ reservation.endDate | date:'HH:mm' }} ({{ reservation.duration }}h)</span>
                        </div>
                      </div>
                      
                      <!-- Droite -->
                      <div class="flex flex-col items-start sm:items-end gap-2 w-full sm:w-auto">
                        <div class="flex justify-between sm:justify-end w-full items-center gap-4">
                          <span class="text-xl font-bold text-gray-900">{{ reservation.totalPrice | xof }}</span>
                          <app-status-badge [status]="reservation.status" type="reservation"></app-status-badge>
                        </div>
                        
                        <!-- Actions -->
                        <div class="flex flex-wrap gap-2 mt-2 w-full sm:w-auto sm:justify-end">
                          @if (reservation.status === 'PENDING_APPROVAL' && reservation.canCancel) {
                            <button (click)="cancelReservation(reservation.id)" class="px-3 py-1.5 text-sm font-medium text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors">
                              Annuler
                            </button>
                          }
                          @if (reservation.status === 'APPROVED' && reservation.canConfirm) {
                            <button (click)="confirmReservation(reservation.id)" class="px-4 py-2 text-sm font-bold text-slate-900 bg-amber-500 hover:bg-amber-400 rounded-lg shadow-sm transition-colors ring-2 ring-offset-2 ring-amber-500 focus:outline-none">
                              ✅ Confirmer
                            </button>
                            <button (click)="cancelReservation(reservation.id)" class="px-3 py-1.5 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                              Annuler
                            </button>
                          }
                          @if (reservation.status === 'CONFIRMED') {
                            <a [routerLink]="['/mon-espace/factures', reservation.id]" class="px-3 py-1.5 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                              Voir facture
                            </a>
                          }
                          @if (reservation.status === 'REJECTED') {
                            <a routerLink="/salles" class="px-3 py-1.5 text-sm font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg transition-colors">
                              Nouvelle demande
                            </a>
                          }
                        </div>
                      </div>
                    </div>

                    <!-- Highlight Spécial si Approved -->
                    @if (reservation.status === 'APPROVED') {
                      <div class="bg-blue-50 border border-blue-200 rounded-lg mt-2 p-3 flex items-start gap-2">
                        <span class="material-icons text-blue-500 text-[20px] mt-0.5">info</span>
                        <p class="text-sm text-blue-800 font-medium">
                          ✅ Réservation approuvée ! Vous devez la confirmer pour la finaliser. Sans confirmation sous 48h, elle sera automatiquement annulée.
                        </p>
                      </div>
                    }

                    <!-- Raison du rejet -->
                    @if (reservation.status === 'REJECTED' && reservation.rejectionReason) {
                       <div class="bg-red-50 rounded-lg p-3 mt-2">
                         <p class="text-sm text-red-800"><span class="font-bold">Raison :</span> {{ reservation.rejectionReason }}</p>
                       </div>
                    }
                  </div>
                }
              </div>
          }
        </div>
      }

      <!-- Tab Factures (Placeholder) -->
      @if (activeTab() === 'factures') {
        <div class="py-8 text-center text-gray-500">
          <router-outlet></router-outlet>
          <!-- Si pas de router-outlet actif, afficher un message -->
          <div class="max-w-md mx-auto">
            <app-empty-state type="no-invoices" customTitle="Module en construction" customSubtitle="La section factures sera bientôt disponible."></app-empty-state>
          </div>
        </div>
      }

      <!-- Tab Profil (Placeholder) -->
      @if (activeTab() === 'profil') {
        <div class="py-8 text-center text-gray-500">
          <router-outlet></router-outlet>
          <div class="max-w-md mx-auto">
            <app-empty-state type="no-documents" customTitle="Mon Profil" customSubtitle="Vos informations personnelles."></app-empty-state>
          </div>
        </div>
      }

    </div>
  `
})
export class ClientDashboardPageComponent implements OnInit {
  userService = inject(UserService);
  reservationService = inject(ReservationService);
  router = inject(Router);
  toastService = inject(ToastService);

  user = signal<DashboardUser | null>(null);
  reservations = signal<Reservation[]>([]);
  isLoading = signal(true);
  error = signal<string | null>(null);
  
  activeTab = signal<'reservations' | 'factures' | 'profil'>('reservations');
  selectedStatus = signal<string>('all');
  searchRef = signal('');
  dismissPenaltyBanner = signal(false);

  filteredReservations = computed(() => {
    const status = this.selectedStatus();
    const search = this.searchRef().toUpperCase().trim();
    
    return this.reservations().filter(r => {
      const matchStatus = status === 'all' || r.status === status;
      const matchSearch = !search || r.reference.includes(search);
      return matchStatus && matchSearch;
    });
  });

  isEmpty = computed(() => !this.isLoading() && !this.error() && this.filteredReservations().length === 0);

  ngOnInit() {
    this.dismissPenaltyBanner.set(localStorage.getItem('dismissPenaltyBanner') === 'true');
    this.loadData();
  }

  retry() {
    this.error.set(null);
    this.isLoading.set(true);
    this.loadData();
  }

  hidePenaltyBanner() {
    this.dismissPenaltyBanner.set(true);
    localStorage.setItem('dismissPenaltyBanner', 'true');
  }

  loadData() {
    this.isLoading.set(true);
    
    forkJoin({
      user: this.userService.me(),
      reservations: this.reservationService.myReservations()
    }).subscribe({
      next: (res) => {
        this.user.set(res.user);
        this.reservations.set(res.reservations);
        this.isLoading.set(false);
      },
      error: () => {
        this.error.set('Impossible de charger vos données.');
        this.isLoading.set(false);
      }
    });
  }

  confirmReservation(id: string) {
    if (!confirm('Êtes-vous sûr de vouloir confirmer cette réservation ?')) return;

    this.reservationService.confirm(id).subscribe({
      next: () => {
        this.toastService.success('Succès', 'Réservation confirmée avec succès.');
        // Mettre à jour l'état local
        const updated = this.reservations().map(r => 
          r.id === id ? { ...r, status: 'CONFIRMED' as ReservationStatus, canConfirm: false } : r
        );
        this.reservations.set(updated);
      },
      error: () => {
        this.toastService.error('Erreur', 'Impossible de confirmer la réservation.');
      }
    });
  }

  cancelReservation(id: string) {
    this.router.navigate(['/mon-espace/reservation', id, 'cancel']);
  }
}
