import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AdminSidebarComponent } from '../../../shared/components/admin-sidebar/admin-sidebar.component';
import { AdminService, AdminReservationDetail, ConflictingSlot } from '../../../core/services/admin.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-admin-request-detail-page',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, AdminSidebarComponent],
  template: `
    <div class="min-h-screen bg-gray-50 flex">
      <!-- Sidebar -->
      <app-admin-sidebar></app-admin-sidebar>

      <!-- Main Content -->
      <main class="flex-1 ml-64 p-8 overflow-auto">
        @if (isLoading()) {
          <div class="animate-pulse space-y-6">
            <div class="h-8 w-64 bg-gray-200 rounded"></div>
            <div class="h-24 bg-gray-200 rounded-xl"></div>
            <div class="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-6">
              <div class="space-y-6">
                <div class="h-64 bg-gray-200 rounded-xl"></div>
                <div class="h-64 bg-gray-200 rounded-xl"></div>
              </div>
              <div class="h-96 bg-gray-200 rounded-xl"></div>
            </div>
          </div>
        } @else if (detail()) {
          <!-- Breadcrumb & Header -->
          <div class="mb-6">
            <nav class="flex text-sm text-gray-500 mb-2" aria-label="Breadcrumb">
              <ol class="flex items-center space-x-2">
                <li><a routerLink="/admin/dashboard" class="hover:text-amber-600 transition-colors">Admin</a></li>
                <li><span class="material-icons text-[16px]">chevron_right</span></li>
                <li><a routerLink="/admin/demandes" class="hover:text-amber-600 transition-colors">Demandes</a></li>
                <li><span class="material-icons text-[16px]">chevron_right</span></li>
                <li class="font-medium text-gray-900" aria-current="page">{{ detail()!.reference }}</li>
              </ol>
            </nav>
            <h2 class="text-3xl font-bold font-display text-gray-900 tracking-tight">Demande #{{ detail()!.reference }}</h2>
          </div>

          <!-- Status Banner -->
          <div class="mb-6 rounded-xl border p-4 flex items-center gap-3"
               [ngClass]="{
                 'bg-amber-50 border-amber-200 text-amber-800': detail()!.status === 'PENDING_APPROVAL',
                 'bg-emerald-50 border-emerald-200 text-emerald-800': detail()!.status === 'APPROVED',
                 'bg-red-50 border-red-200 text-red-800': detail()!.status === 'REJECTED' || detail()!.status === 'CANCELLED',
                 'bg-blue-50 border-blue-200 text-blue-800': detail()!.status === 'COMPLETED'
               }">
            <span class="material-icons text-[24px]">
              {{ 
                detail()!.status === 'PENDING_APPROVAL' ? 'pending_actions' : 
                detail()!.status === 'APPROVED' ? 'check_circle' : 
                detail()!.status === 'COMPLETED' ? 'task_alt' : 'cancel' 
              }}
            </span>
            <div class="flex-1">
              <p class="font-bold">
                {{ 
                  detail()!.status === 'PENDING_APPROVAL' ? 'Demande en attente d\\'approbation' : 
                  detail()!.status === 'APPROVED' ? 'Réservation approuvée' : 
                  detail()!.status === 'COMPLETED' ? 'Réservation terminée' : 'Réservation rejetée/annulée' 
                }}
              </p>
              <p class="text-sm mt-0.5 opacity-90">
                @if (detail()!.status === 'PENDING_APPROVAL') {
                  Créée le {{ detail()!.createdAt | date:'dd MMM yyyy à HH:mm' }}. 
                  @if (detail()!.daysUntilExpiry <= 2) {
                    <span class="font-bold underline decoration-red-500/50 underline-offset-2 decoration-2 text-red-700">
                      Expire dans {{ Math.max(0, detail()!.daysUntilExpiry) }} jour(s).
                    </span>
                  } @else {
                    Expire le {{ detail()!.expiresAt | date:'dd MMM yyyy' }}.
                  }
                } @else {
                  Créée le {{ detail()!.createdAt | date:'dd MMM yyyy à HH:mm' }}.
                }
              </p>
            </div>
          </div>

          <!-- 2 Columns Layout -->
          <div class="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-6">
            
            <!-- Colonne Gauche -->
            <div class="space-y-6">
              
              <!-- CARD DÉTAILS RÉSERVATION -->
              <div class="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div class="p-5 border-b border-gray-100 flex items-center justify-between">
                  <h3 class="font-bold text-gray-900 flex items-center gap-2">
                    <span class="material-icons text-gray-400">event</span>
                    Détails de l'événement
                  </h3>
                </div>
                <div class="p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <p class="text-sm text-gray-500 mb-1">Salle demandée</p>
                    <p class="font-medium text-gray-900">{{ detail()!.room.name }} ({{ detail()!.room.capacity }} places)</p>
                  </div>
                  <div>
                    <p class="text-sm text-gray-500 mb-1">Date</p>
                    <p class="font-medium text-gray-900">{{ detail()!.startDate | date:'longDate':'':'fr-FR' }}</p>
                  </div>
                  <div>
                    <p class="text-sm text-gray-500 mb-1">Horaire</p>
                    <p class="font-medium text-gray-900">
                      {{ detail()!.startDate | date:'HH:mm' }} - {{ detail()!.endDate | date:'HH:mm' }}
                    </p>
                  </div>
                  <div>
                    <p class="text-sm text-gray-500 mb-1">Durée totale</p>
                    <p class="font-medium text-gray-900">{{ detail()!.duration }} heures</p>
                  </div>
                </div>
              </div>

              <!-- CARD INFORMATIONS UTILISATEUR -->
              <div class="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div class="p-5 border-b border-gray-100">
                  <h3 class="font-bold text-gray-900 flex items-center gap-2">
                    <span class="material-icons text-gray-400">person</span>
                    Informations Utilisateur
                  </h3>
                </div>
                <div class="p-5">
                  <div class="flex items-start justify-between mb-6">
                    <div>
                      <p class="font-bold text-lg text-gray-900">{{ detail()!.user.name }}</p>
                      <p class="text-gray-500">{{ detail()!.user.email }}</p>
                    </div>
                    <div class="flex flex-col items-end gap-2">
                      <span class="inline-flex items-center px-2 py-1 rounded text-xs font-medium"
                            [ngClass]="detail()!.user.accountType === 'PROFESSIONNEL' ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-100 text-slate-800'">
                        {{ detail()!.user.accountType }}
                      </span>
                      <span class="inline-flex items-center px-2 py-1 rounded text-xs font-medium"
                            [ngClass]="detail()!.user.accountStatus === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'">
                        Compte {{ detail()!.user.accountStatus === 'ACTIVE' ? 'Actif' : 'Bloqué' }}
                      </span>
                    </div>
                  </div>

                  @if (detail()!.user.accountType === 'PROFESSIONNEL') {
                    <div class="grid grid-cols-2 gap-4 mb-6 bg-gray-50 p-4 rounded-lg border border-gray-100">
                      <div>
                        <p class="text-xs text-gray-500 mb-1">IFU</p>
                        <p class="font-mono text-sm text-gray-900">{{ detail()!.user.ifu || 'Non renseigné' }}</p>
                      </div>
                      <div>
                        <p class="text-xs text-gray-500 mb-1">RCCM</p>
                        <p class="font-mono text-sm text-gray-900">{{ detail()!.user.rccm || 'Non renseigné' }}</p>
                      </div>
                    </div>
                  }

                  <div class="flex items-center justify-between py-3 border-t border-gray-100">
                    <div class="text-sm text-gray-600">
                      <span class="font-medium text-gray-900">{{ detail()!.user.totalReservations }}</span> réservations au total
                      <span class="mx-2 text-gray-300">|</span>
                      <span class="font-medium text-gray-900">{{ detail()!.user.lateCancellations }}</span> annulation(s) tardive(s)
                    </div>
                    @if (detail()!.user.pendingPenalty) {
                      <span class="inline-flex items-center gap-1 px-2 py-1 bg-amber-100 text-amber-800 rounded text-xs font-medium">
                        <span class="material-icons text-[14px]">warning</span> Pénalité en cours
                      </span>
                    }
                  </div>
                </div>
              </div>

              <!-- CARD FINANCIER -->
              <div class="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div class="p-5 border-b border-gray-100">
                  <h3 class="font-bold text-gray-900 flex items-center gap-2">
                    <span class="material-icons text-gray-400">payments</span>
                    Informations Financières
                  </h3>
                </div>
                <div class="p-5">
                  <table class="w-full text-sm">
                    <tbody class="divide-y divide-gray-100">
                      <tr>
                        <td class="py-3 text-gray-500">Montant de base ({{ detail()!.duration }}h)</td>
                        <td class="py-3 text-right font-medium text-gray-900">{{ detail()!.baseAmount | number:'1.0-0' }} XOF</td>
                      </tr>
                      @if (detail()!.penaltyAmount > 0) {
                        <tr>
                          <td class="py-3 text-red-600">Pénalité (annulation tardive)</td>
                          <td class="py-3 text-right font-medium text-red-600">+ {{ detail()!.penaltyAmount | number:'1.0-0' }} XOF</td>
                        </tr>
                      }
                      <tr>
                        <td class="py-4 text-base font-bold text-gray-900">Total à payer</td>
                        <td class="py-4 text-right text-base font-bold text-gray-900">{{ detail()!.totalAmount | number:'1.0-0' }} XOF</td>
                      </tr>
                    </tbody>
                  </table>
                  <div class="mt-4 pt-4 border-t border-gray-100">
                    <p class="text-sm text-gray-500 mb-1">Mode de paiement souhaité</p>
                    <p class="font-medium text-gray-900 flex items-center gap-2">
                      <span class="material-icons text-gray-400 text-[18px]">account_balance_wallet</span>
                      {{ detail()!.paymentMethod }}
                    </p>
                  </div>
                </div>
              </div>

              <!-- CARD VÉRIFICATION DISPONIBILITÉ -->
              <div class="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div class="p-5 border-b border-gray-100 flex items-center justify-between">
                  <h3 class="font-bold text-gray-900 flex items-center gap-2">
                    <span class="material-icons text-gray-400">calendar_month</span>
                    Vérification des disponibilités
                  </h3>
                  @if (detail()!.conflictingReservations.length === 0) {
                    <span class="inline-flex items-center gap-1 text-emerald-600 text-sm font-medium">
                      <span class="material-icons text-[18px]">check_circle</span> Aucun chevauchement
                    </span>
                  } @else {
                    <span class="inline-flex items-center gap-1 text-red-600 text-sm font-medium">
                      <span class="material-icons text-[18px]">warning</span> {{ detail()!.conflictingReservations.length }} conflit(s) détecté(s)
                    </span>
                  }
                </div>
                <div class="p-5">
                  <!-- Mini Calendar SVG -->
                  <div class="w-full h-48 relative mb-6 border border-gray-100 rounded bg-gray-50/50">
                     <svg viewBox="0 0 700 200" preserveAspectRatio="none" class="w-full h-full">
                       <!-- Lignes d'heures (08:00 à 20:00 = 12h, disons 10h à 18h pour simplifier) -->
                       <line x1="50" y1="20" x2="700" y2="20" stroke="#f3f4f6" stroke-width="1" />
                       <line x1="50" y1="100" x2="700" y2="100" stroke="#f3f4f6" stroke-width="1" />
                       <line x1="50" y1="180" x2="700" y2="180" stroke="#e5e7eb" stroke-width="2" />
                       
                       <text x="40" y="25" text-anchor="end" fill="#9ca3af" font-size="10" font-family="sans-serif">08:00</text>
                       <text x="40" y="105" text-anchor="end" fill="#9ca3af" font-size="10" font-family="sans-serif">14:00</text>
                       <text x="40" y="185" text-anchor="end" fill="#9ca3af" font-size="10" font-family="sans-serif">20:00</text>

                       <!-- Jours (7 colonnes) -->
                       @for (day of [0,1,2,3,4,5,6]; track day) {
                         <line [attr.x1]="50 + (day * 90) + 45" y1="20" [attr.x2]="50 + (day * 90) + 45" y2="180" stroke="#f3f4f6" stroke-width="1" stroke-dasharray="4" />
                       }

                       <!-- Slot Actuel (demande en cours), ex: jour 3 (centre), de 09:00 (y=33) à 17:00 (y=140) -->
                       <rect x="285" y="33" width="70" height="107" fill="rgba(59, 130, 246, 0.1)" stroke="#3b82f6" stroke-width="2" stroke-dasharray="4" rx="4" />
                       <text x="320" y="85" text-anchor="middle" fill="#2563eb" font-size="12" font-family="sans-serif" font-weight="bold">Cible</text>

                       @if (detail()!.conflictingReservations.length > 0) {
                          <!-- Slot conflit (ex: même jour de 14:00 à 18:00) -->
                          <rect x="295" y="100" width="50" height="53" fill="rgba(239, 68, 68, 0.2)" stroke="#ef4444" stroke-width="2" rx="4" />
                       }
                     </svg>
                  </div>

                  @if (detail()!.conflictingReservations.length > 0) {
                    <div class="space-y-3">
                      <h4 class="text-sm font-bold text-gray-900">Réservations existantes sur ce créneau :</h4>
                      @for (conflict of detail()!.conflictingReservations; track conflict.reference) {
                        <div class="flex items-center justify-between p-3 bg-red-50 border border-red-100 rounded-lg">
                          <div>
                            <p class="font-medium text-red-900 text-sm">{{ conflict.reference }}</p>
                            <p class="text-xs text-red-700 mt-0.5">
                              {{ conflict.startDate | date:'HH:mm' }} - {{ conflict.endDate | date:'HH:mm' }}
                            </p>
                          </div>
                          <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                            {{ conflict.status }}
                          </span>
                        </div>
                      }
                    </div>
                  }
                </div>
              </div>

            </div>

            <!-- Colonne Droite (Sticky) -->
            <div class="relative">
              <div class="sticky top-8 space-y-6">
                
                <div class="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                  @if (detail()!.status === 'PENDING_APPROVAL') {
                    <h3 class="font-bold text-gray-900 mb-2">Décision administrative</h3>
                    <p class="text-sm text-gray-500 mb-6">Cette décision sera notifiée par email à l'utilisateur.</p>

                    <button 
                      (click)="approveWithConfirm()"
                      [disabled]="isSubmitting() || detail()!.conflictingReservations.length > 0"
                      class="w-full flex items-center justify-center gap-2 px-4 py-3 bg-emerald-500 text-white rounded-lg font-bold hover:bg-emerald-600 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed">
                      @if (isSubmitting()) { <span class="material-icons animate-spin text-[20px]">refresh</span> }
                      @else { <span class="material-icons text-[20px]">check_circle</span> }
                      Approuver la demande
                    </button>

                    @if (detail()!.conflictingReservations.length > 0) {
                      <p class="text-xs text-red-600 mt-2 text-center">Impossible d'approuver : chevauchement détecté.</p>
                    }

                    <div class="relative py-6">
                      <div class="absolute inset-0 flex items-center" aria-hidden="true">
                        <div class="w-full border-t border-gray-200"></div>
                      </div>
                      <div class="relative flex justify-center">
                        <span class="px-3 bg-white text-sm text-gray-400">ou</span>
                      </div>
                    </div>

                    <div class="space-y-4">
                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Motif de rejet (obligatoire)</label>
                        <textarea 
                          [(ngModel)]="rejectReason"
                          rows="3" 
                          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 text-sm resize-none"
                          placeholder="Ex: Salle indisponible, maintenance..."></textarea>
                      </div>
                      <button 
                        (click)="rejectWithConfirm()"
                        [disabled]="rejectReason().length < 5 || isSubmitting()"
                        class="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white border-2 border-red-200 text-red-600 rounded-lg font-bold hover:bg-red-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                        @if (isSubmitting()) { <span class="material-icons animate-spin text-[20px]">refresh</span> }
                        @else { <span class="material-icons text-[20px]">cancel</span> }
                        Rejeter la demande
                      </button>
                    </div>

                    <p class="text-xs text-gray-400 italic text-center mt-6">
                      Toute action effectuée sera enregistrée dans le journal d'audit système avec votre identifiant admin.
                    </p>
                  } @else {
                    <h3 class="font-bold text-gray-900 mb-2">Statut de la demande</h3>
                    <div class="p-4 rounded-lg bg-gray-50 border border-gray-100 mb-4">
                      <p class="text-sm font-medium text-gray-700 mb-1">Statut actuel</p>
                      <span class="inline-flex items-center px-2.5 py-1 rounded-md text-sm font-medium"
                            [ngClass]="{
                              'bg-emerald-100 text-emerald-800': detail()!.status === 'APPROVED' || detail()!.status === 'COMPLETED',
                              'bg-red-100 text-red-800': detail()!.status === 'REJECTED' || detail()!.status === 'CANCELLED'
                            }">
                        {{ detail()!.status }}
                      </span>
                    </div>
                    <p class="text-sm text-gray-500">
                      Cette demande a déjà été traitée et ne nécessite plus d'action administrative.
                    </p>
                  }
                </div>
              </div>
            </div>

          </div>
        }
      </main>
    </div>
  `
})
export class AdminRequestDetailPageComponent implements OnInit {
  route = inject(ActivatedRoute);
  router = inject(Router);
  adminService = inject(AdminService);
  toastService = inject(ToastService);
  Math = Math;

  reservationId = signal<string>('');
  detail = signal<AdminReservationDetail | null>(null);
  isLoading = signal(true);
  
  rejectReason = signal('');
  isSubmitting = signal(false);

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.reservationId.set(id);
        this.loadDetail(id);
      }
    });
  }

  loadDetail(id: string) {
    this.isLoading.set(true);
    this.adminService.getReservationDetail(id).subscribe({
      next: (data) => {
        // Ajouter quelques conflits fictifs pour la démonstration si le status est PENDING_APPROVAL
        if (data.status === 'PENDING_APPROVAL') {
          // On peut simuler un conflit ou pas. Laissons vide pour le chemin nominal.
          // data.conflictingReservations = [{ reference: 'RES-000', startDate: '...', endDate: '...', status: 'APPROVED' }];
        }
        this.detail.set(data);
        this.isLoading.set(false);
      },
      error: () => {
        this.toastService.error('Erreur', 'Impossible de charger les détails');
        this.router.navigate(['/admin/demandes']);
      }
    });
  }

  approveWithConfirm() {
    const d = this.detail();
    if (!d) return;

    if (!confirm(`Confirmez-vous l'approbation de la demande #${d.reference} ? L'utilisateur recevra un email.`)) {
      return;
    }

    this.isSubmitting.set(true);
    this.adminService.approveReservation(d.id).subscribe({
      next: () => {
        this.toastService.success('Succès', 'Demande approuvée avec succès');
        this.router.navigate(['/admin/demandes']);
      },
      error: () => {
        this.toastService.error('Erreur', 'Impossible d\'approuver la demande');
        this.isSubmitting.set(false);
      }
    });
  }

  rejectWithConfirm() {
    const d = this.detail();
    const reason = this.rejectReason();
    if (!d || reason.length < 5) return;

    if (!confirm(`Confirmez-vous le rejet de la demande #${d.reference} ?`)) {
      return;
    }

    this.isSubmitting.set(true);
    this.adminService.rejectReservation(d.id, reason).subscribe({
      next: () => {
        this.toastService.success('Succès', 'Demande rejetée avec succès');
        this.router.navigate(['/admin/demandes']);
      },
      error: () => {
        this.toastService.error('Erreur', 'Impossible de rejeter la demande');
        this.isSubmitting.set(false);
      }
    });
  }
}
