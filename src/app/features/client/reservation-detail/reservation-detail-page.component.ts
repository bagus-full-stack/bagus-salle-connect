import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AppNavbarComponent } from '../../../shared/components/navbar/app-navbar.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { XofPipe } from '../../../shared/pipes/xof.pipe';
import { ReservationService, ReservationStatus } from '../../../core/services/reservation.service';
import { ToastService } from '../../../core/services/toast.service';

export interface TimelineEvent {
  label: string; date: string; completed: boolean; current: boolean;
}

export interface ReservationDetail {
  id: string; reference: string; status: ReservationStatus;
  roomName: string; roomId: string; roomContactPhone: string;
  startDate: string; endDate: string; duration: number;
  baseAmount: number; penaltyAmount: number; totalAmount: number;
  paymentMethod: 'SUR_PLACE' | 'CHEQUE';
  paymentStatus: 'PENDING' | 'PAID' | 'UNPAID' | 'VALIDATING';
  chequeDocuments?: { chequeUploaded: boolean; idUploaded: boolean; validationStatus: string; };
  rejectionReason?: string;
  timeline: TimelineEvent[];
  cancellationDeadline: string;
  hasPenaltyRisk: boolean;
}

@Component({
  selector: 'app-reservation-detail-page',
  standalone: true,
  imports: [CommonModule, RouterLink, AppNavbarComponent, StatusBadgeComponent, XofPipe],
  template: `
    <app-navbar></app-navbar>

    @if (isLoading()) {
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
        <div class="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
        <div class="h-16 bg-gray-200 rounded w-full mb-8"></div>
        <div class="grid lg:grid-cols-[3fr_2fr] gap-8">
          <div class="space-y-6">
             <div class="h-64 bg-gray-200 rounded-xl"></div>
             <div class="h-48 bg-gray-200 rounded-xl"></div>
          </div>
          <div class="h-96 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    } @else if (detail()) {
      <!-- Status Banner -->
      <div class="w-full px-4 py-3 text-center sm:text-left sm:px-6 lg:px-8 mb-6"
           [ngClass]="{
             'bg-amber-100 text-amber-900 border-b border-amber-300': detail()!.status === 'PENDING_APPROVAL',
             'bg-blue-100 text-blue-900 border-b border-blue-300': detail()!.status === 'APPROVED',
             'bg-green-100 text-green-900 border-b border-green-300': detail()!.status === 'CONFIRMED',
             'bg-red-100 text-red-900 border-b border-red-300': detail()!.status === 'REJECTED' || detail()!.status === 'CANCELLED'
           }">
        <div class="max-w-7xl mx-auto flex items-center justify-center sm:justify-start gap-2">
           @if (detail()!.status === 'PENDING_APPROVAL') {
             <span class="material-icons text-amber-600">schedule</span>
             <p class="font-medium">En attente d'approbation — Expire le {{ detail()!.cancellationDeadline | date:'dd/MM/yyyy à HH:mm' }}</p>
           }
           @if (detail()!.status === 'APPROVED') {
             <span class="material-icons text-blue-600">check_circle</span>
             <p class="font-medium">Approuvée — Confirmation requise</p>
           }
           @if (detail()!.status === 'CONFIRMED') {
             <span class="material-icons text-green-600">verified</span>
             <p class="font-medium">Confirmée</p>
           }
           @if (detail()!.status === 'REJECTED') {
             <span class="material-icons text-red-600">cancel</span>
             <p class="font-medium">Rejetée</p>
           }
           @if (detail()!.status === 'CANCELLED') {
             <span class="material-icons text-red-600">cancel</span>
             <p class="font-medium">Annulée</p>
           }
        </div>
      </div>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 mb-12">
        
        <!-- Breadcrumb & Title -->
        <div class="mb-8">
          <nav class="flex text-sm text-gray-500 mb-2">
            <a routerLink="/mon-espace" class="hover:text-gray-900 transition-colors">Espace client</a>
            <span class="mx-2">&gt;</span>
            <span class="text-gray-900 font-medium">Réservation {{ detail()!.reference }}</span>
          </nav>
          <h1 class="text-3xl font-bold font-display text-gray-900">Réservation {{ detail()!.reference }}</h1>
        </div>

        <!-- 2 Columns Layout -->
        <div class="grid lg:grid-cols-[3fr_2fr] gap-8 relative items-start">
          
          <!-- GAUCHE -->
          <div class="space-y-6">
            
            <!-- Détails de la réservation -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
               <h2 class="text-lg font-bold text-gray-900 mb-4 border-b border-gray-100 pb-2">Informations générales</h2>
               
               <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                 <div>
                   <p class="text-sm text-gray-500">Référence</p>
                   <p class="font-mono text-gray-900 font-medium">{{ detail()!.reference }}</p>
                 </div>
                 <div>
                   <p class="text-sm text-gray-500">Statut</p>
                   <div class="mt-1">
                     <app-status-badge [status]="detail()!.status" type="reservation"></app-status-badge>
                   </div>
                 </div>
                 <div>
                   <p class="text-sm text-gray-500">Salle</p>
                   <a [routerLink]="['/salles', detail()!.roomId]" class="text-amber-600 font-bold hover:text-amber-700 hover:underline">
                     {{ detail()!.roomName }}
                   </a>
                 </div>
                 <div>
                   <p class="text-sm text-gray-500">Durée</p>
                   <p class="text-gray-900 font-medium">{{ detail()!.duration }} heures</p>
                 </div>
                 <div>
                   <p class="text-sm text-gray-500">Date de début</p>
                   <p class="text-gray-900 font-medium">{{ detail()!.startDate | date:'dd MMM yyyy, HH:mm' }}</p>
                 </div>
                 <div>
                   <p class="text-sm text-gray-500">Date de fin</p>
                   <p class="text-gray-900 font-medium">{{ detail()!.endDate | date:'dd MMM yyyy, HH:mm' }}</p>
                 </div>
               </div>
            </div>

            <!-- Récapitulatif financier -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 class="text-lg font-bold text-gray-900 mb-4 border-b border-gray-100 pb-2">Récapitulatif financier</h2>
              
              <div class="space-y-3">
                <div class="flex justify-between items-center text-gray-600">
                  <span>Montant de base</span>
                  <span>{{ detail()!.baseAmount | xof }}</span>
                </div>
                @if (detail()!.penaltyAmount > 0) {
                  <div class="flex justify-between items-center text-red-600">
                    <span>Pénalité (+10%)</span>
                    <span>{{ detail()!.penaltyAmount | xof }}</span>
                  </div>
                }
                <div class="flex justify-between items-center pt-4 border-t border-gray-200 mt-2">
                  <span class="font-bold text-gray-900 text-lg">Total TTC</span>
                  <span class="font-bold text-gray-900 text-2xl">{{ detail()!.totalAmount | xof }}</span>
                </div>
              </div>
            </div>

            <!-- Mode de paiement -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 class="text-lg font-bold text-gray-900 mb-4 border-b border-gray-100 pb-2">Paiement</h2>
              
              @switch (detail()!.paymentMethod) {
                @case ('CHEQUE') {
                  <div class="space-y-4">
                    <div class="flex items-center gap-2">
                      <span class="material-icons text-gray-400">account_balance_wallet</span>
                      <span class="font-medium text-gray-900">Paiement par chèque</span>
                    </div>
                    
                    <div class="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        <div>
                          <p class="text-gray-500 mb-1">Scan du chèque</p>
                          <p class="font-medium flex items-center gap-1">
                            @if (detail()!.chequeDocuments?.chequeUploaded) {
                              <span class="material-icons text-green-500 text-[18px]">check_circle</span> Fourni
                            } @else {
                              <span class="material-icons text-amber-500 text-[18px]">pending</span> En attente
                            }
                          </p>
                        </div>
                        <div>
                          <p class="text-gray-500 mb-1">Pièce d'identité</p>
                          <p class="font-medium flex items-center gap-1">
                            @if (detail()!.chequeDocuments?.idUploaded) {
                              <span class="material-icons text-green-500 text-[18px]">check_circle</span> Fournie
                            } @else {
                              <span class="material-icons text-amber-500 text-[18px]">pending</span> En attente
                            }
                          </p>
                        </div>
                      </div>
                      
                      <div class="mt-4 pt-4 border-t border-gray-200">
                         <p class="text-sm text-gray-500">Statut de validation : <span class="font-bold text-gray-900">{{ detail()!.chequeDocuments?.validationStatus || 'En cours' }}</span></p>
                      </div>
                    </div>
                  </div>
                }
                @case ('SUR_PLACE') {
                  <div class="bg-blue-50 border border-blue-200 p-4 rounded-lg flex items-start gap-3">
                    <span class="material-icons text-blue-500 mt-0.5">info</span>
                    <div>
                      <h3 class="font-bold text-blue-900">Paiement sur place</h3>
                      <p class="text-blue-800 text-sm mt-1">Le paiement sera à régler le jour de votre réservation à l'accueil.</p>
                    </div>
                  </div>
                }
              }
            </div>

            <!-- Timeline -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 class="text-lg font-bold text-gray-900 mb-6 border-b border-gray-100 pb-2">Suivi de la demande</h2>
              
              <div class="relative pl-6 space-y-8 before:absolute before:inset-0 before:ml-[11px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gray-200">
                @for (event of detail()!.timeline; track $index) {
                  <div class="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    
                    <!-- Icon -->
                    <div class="absolute left-[-24px] flex items-center justify-center w-6 h-6 rounded-full border-2 bg-white shadow shrink-0"
                         [ngClass]="{
                           'border-green-500 text-green-500': event.completed,
                           'border-amber-500 text-amber-500': event.current && !event.completed,
                           'border-gray-300 text-gray-300': !event.completed && !event.current
                         }">
                      @if (event.completed) {
                        <span class="material-icons text-[14px]">check</span>
                      }
                      @if (event.current && !event.completed) {
                        <span class="absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75 animate-ping"></span>
                        <div class="w-2 h-2 bg-amber-500 rounded-full"></div>
                      }
                    </div>
                    
                    <!-- Content -->
                    <div class="w-full">
                      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-1" [ngClass]="{'md:flex-row-reverse': $index % 2 !== 0}">
                        <h3 class="font-bold text-gray-900" [ngClass]="{'text-gray-400': !event.completed && !event.current}">{{ event.label }}</h3>
                        @if (event.date) {
                          <time class="text-xs font-medium text-gray-500" [ngClass]="{'md:text-right': $index % 2 !== 0}">{{ event.date | date:'dd MMM yyyy, HH:mm' }}</time>
                        }
                      </div>
                    </div>
                  </div>
                }
              </div>
            </div>

          </div>

          <!-- DROITE (Sticky) -->
          <div class="lg:sticky lg:top-24 space-y-6">
            
            <!-- Action Card -->
            @if (detail()!.status === 'APPROVED') {
              <div class="bg-blue-50 border border-blue-300 rounded-2xl shadow-xl p-6">
                <div class="flex items-center gap-2 mb-4">
                  <span class="material-icons text-blue-600">bolt</span>
                  <h2 class="text-xl font-bold text-blue-900">Action requise</h2>
                </div>
                
                <p class="text-sm text-blue-800 mb-6">Votre demande a été approuvée ! Confirmez-la dès maintenant pour garantir votre créneau.</p>
                
                <button 
                  (click)="confirmReservation()"
                  [disabled]="isConfirming()"
                  class="w-full mb-4 px-4 py-3 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl shadow-sm transition-colors flex justify-center items-center gap-2 disabled:opacity-50">
                  @if (isConfirming()) {
                    <span class="material-icons animate-spin">refresh</span>
                    Confirmation...
                  } @else {
                    <span class="material-icons">check_circle</span>
                    Confirmer définitivement
                  }
                </button>
                
                <div class="text-center">
                  <button (click)="navigateToCancel()" class="text-sm font-medium text-red-600 hover:text-red-700 hover:underline transition-colors">
                    Annuler ma réservation
                  </button>
                </div>
                
                @if (detail()!.hasPenaltyRisk) {
                  <div class="mt-4 bg-amber-100 border border-amber-200 rounded-lg p-3 flex items-start gap-2">
                    <span class="material-icons text-amber-600 text-[18px] mt-0.5">warning</span>
                    <p class="text-xs text-amber-800">
                      <strong>Attention :</strong> Une annulation à moins de 24h entraîne une pénalité de 10% sur votre prochaine réservation.
                    </p>
                  </div>
                }
              </div>
            }

            @if (detail()!.status === 'CONFIRMED') {
              <div class="bg-white border border-gray-200 rounded-2xl shadow-xl p-6">
                <h2 class="text-lg font-bold text-gray-900 mb-4">Documents</h2>
                
                <button class="w-full mb-4 px-4 py-3 border-2 border-gray-200 hover:border-gray-300 text-gray-700 font-bold rounded-xl transition-colors flex justify-center items-center gap-2">
                  <span class="material-icons text-gray-500">description</span>
                  Télécharger ma facture
                </button>
                
                <div class="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                  <span class="text-sm text-gray-500">Paiement</span>
                  <span class="px-2.5 py-1 rounded-full text-xs font-bold"
                        [ngClass]="{
                          'bg-green-100 text-green-700': detail()!.paymentStatus === 'PAID',
                          'bg-amber-100 text-amber-700': detail()!.paymentStatus === 'PENDING' || detail()!.paymentStatus === 'VALIDATING',
                          'bg-red-100 text-red-700': detail()!.paymentStatus === 'UNPAID'
                        }">
                    {{ detail()!.paymentStatus === 'PAID' ? 'Payé' : detail()!.paymentStatus === 'PENDING' ? 'En attente' : detail()!.paymentStatus === 'VALIDATING' ? 'En validation' : 'Non payé' }}
                  </span>
                </div>
              </div>
            }

            @if (detail()!.status === 'REJECTED') {
              <div class="bg-red-50 border border-red-200 rounded-2xl shadow-xl p-6 text-center">
                <span class="material-icons text-red-500 text-4xl mb-2">cancel</span>
                <h2 class="text-lg font-bold text-red-900 mb-2">Demande rejetée</h2>
                <p class="text-sm text-red-800 bg-red-100 p-3 rounded-lg text-left mb-6">
                  <strong>Motif :</strong> {{ detail()!.rejectionReason || 'Aucun motif fourni.' }}
                </p>
                <a routerLink="/salles" class="inline-flex justify-center items-center w-full px-4 py-3 bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold rounded-xl transition-colors">
                  Nouvelle demande
                </a>
              </div>
            }
            
            @if (detail()!.status === 'PENDING_APPROVAL') {
               <div class="bg-white border border-gray-200 rounded-2xl shadow-xl p-6">
                 <div class="flex items-center gap-2 mb-4">
                  <span class="material-icons text-amber-600">hourglass_empty</span>
                  <h2 class="text-lg font-bold text-gray-900">En cours de traitement</h2>
                </div>
                <p class="text-sm text-gray-600 mb-6">L'administrateur va examiner votre demande dans les plus brefs délais.</p>
                <div class="text-center">
                  <button (click)="navigateToCancel()" class="text-sm font-medium text-red-600 hover:text-red-700 hover:underline transition-colors">
                    Annuler ma demande
                  </button>
                </div>
               </div>
            }

            <!-- Contact Card -->
            <div class="bg-gray-50 border border-gray-200 rounded-xl p-6">
              <h3 class="font-bold text-gray-900 mb-2">Besoin d'aide ?</h3>
              <p class="text-sm text-gray-600 mb-4">Contactez notre support pour toute question concernant cette réservation.</p>
              <a href="tel:{{ detail()!.roomContactPhone }}" class="flex items-center gap-2 text-amber-600 font-bold hover:text-amber-700 transition-colors">
                <span class="material-icons">phone</span>
                {{ detail()!.roomContactPhone }}
              </a>
            </div>

          </div>
        </div>

      </div>
    }
  `
})
export class ReservationDetailPageComponent implements OnInit {
  route = inject(ActivatedRoute);
  router = inject(Router);
  reservationService = inject(ReservationService);
  toastService = inject(ToastService);

  reservationId = '';
  detail = signal<ReservationDetail | null>(null);
  isLoading = signal(true);
  isConfirming = signal(false);

  ngOnInit() {
    this.reservationId = this.route.snapshot.params['id'];
    this.loadDetail();
  }

  loadDetail() {
    this.isLoading.set(true);
    this.reservationService.getById(this.reservationId).subscribe({
      next: (res: any) => {
        this.detail.set(res as ReservationDetail);
        this.isLoading.set(false);
      },
      error: () => {
        this.toastService.error('Erreur', 'Impossible de charger la réservation');
        this.router.navigate(['/mon-espace']);
      }
    });
  }

  confirmReservation() {
    if (!window.confirm("Confirmer votre réservation ?")) return;
    
    this.isConfirming.set(true);
    this.reservationService.confirm(this.reservationId).subscribe({
      next: () => {
        this.toastService.success('Succès', 'Réservation confirmée');
        this.isConfirming.set(false);
        this.loadDetail(); // Reload pour mettre à jour la timeline et le statut
      },
      error: () => {
        this.toastService.error('Erreur', 'Impossible de confirmer');
        this.isConfirming.set(false);
      }
    });
  }

  navigateToCancel() {
    this.router.navigate(['/mon-espace/reservation', this.reservationId, 'cancel']);
  }
}
