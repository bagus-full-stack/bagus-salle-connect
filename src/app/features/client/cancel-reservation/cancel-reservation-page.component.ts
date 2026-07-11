import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ReservationService } from '../../../core/services/reservation.service';
import { ToastService } from '../../../core/services/toast.service';

export interface CancellationInfo {
  reservationId: string;
  reference: string;
  roomName: string;
  startDate: string;
  endDate: string;
  totalAmount: number;
  isLateCancellation: boolean;
  penaltyAmount: number;
  hoursUntilEvent: number;
}

export type CancellationStep = 'CONFIRMATION' | 'SUCCESS';

@Component({
  selector: 'app-cancel-reservation-page',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="min-h-screen bg-gray-50 flex flex-col">
      <!-- NAVBAR SIMPLIFIÉE -->
      <header class="bg-white border-b border-gray-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center">
          <a [routerLink]="['/client/reservations', id]" class="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors font-medium text-sm">
            <span class="material-icons text-[20px]">arrow_back</span>
            Retour à la réservation
          </a>
        </div>
      </header>

      <!-- CONTENU CENTRÉ -->
      <main class="flex-1 w-full max-w-xl mx-auto py-8 px-4 sm:px-6">
        
        @if (isLoading()) {
          <div class="flex flex-col items-center justify-center py-20">
            <span class="material-icons animate-spin text-amber-500 text-4xl mb-4">refresh</span>
            <p class="text-gray-500 font-medium">Chargement des informations...</p>
          </div>
        } @else if (info(); as inf) {
          
          @if (step() === 'CONFIRMATION') {
            <!-- HEADER CARD -->
            <div class="bg-white shadow-xl rounded-2xl p-6 md:p-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              
              <!-- ICÔNE ALERTE -->
              <div class="flex justify-center mb-6">
                @if (inf.isLateCancellation) {
                  <div class="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center relative">
                    <span class="material-icons text-red-500 text-4xl absolute animate-pulse">warning</span>
                  </div>
                } @else {
                  <div class="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center">
                    <span class="material-icons text-emerald-500 text-4xl">info</span>
                  </div>
                }
              </div>

              <h2 class="text-2xl font-bold font-display text-gray-900 text-center mb-6">
                Confirmer l'annulation de votre réservation
              </h2>

              <!-- RESERVATION SUMMARY -->
              <div class="bg-gray-50 rounded-xl p-4 border border-gray-100 mb-6">
                <div class="flex justify-between items-center mb-2">
                  <span class="text-sm font-bold text-gray-700 font-mono">{{ inf.reference }}</span>
                  <span class="text-sm font-bold text-gray-900">{{ inf.totalAmount | number:'1.0-0' }} XOF</span>
                </div>
                <div class="text-sm text-gray-600">
                  <p class="font-medium text-gray-800 mb-0.5">{{ inf.roomName }}</p>
                  <p>{{ inf.startDate | date:'dd/MM/yyyy HH:mm' }} - {{ inf.endDate | date:'HH:mm' }}</p>
                </div>
              </div>

              <!-- SCENARIO A — ANNULATION GRATUITE -->
              @if (!inf.isLateCancellation) {
                <div class="bg-green-50 border border-green-300 rounded-xl p-4 mb-6">
                  <h3 class="font-bold text-green-800 flex items-center gap-2 mb-2">
                    <span class="material-icons text-green-600 text-[20px]">check_circle</span>
                    Annulation gratuite
                  </h3>
                  <p class="text-sm text-green-700">
                    Vous êtes à {{ inf.hoursUntilEvent }}h de votre événement.<br>
                    Aucune pénalité ne sera appliquée.
                  </p>
                </div>

                <div class="mb-6">
                  <label class="block text-sm font-bold text-gray-700 mb-2">Motif d'annulation (facultatif)</label>
                  <textarea 
                    rows="3" 
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm"
                    placeholder="Pouvez-vous nous dire pourquoi vous annulez ?"></textarea>
                </div>

                <button 
                  (click)="confirmCancellation()"
                  [disabled]="isCancelling()"
                  class="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-sm transition-colors disabled:opacity-50 flex justify-center items-center gap-2">
                  @if (isCancelling()) {
                    <span class="material-icons animate-spin text-[20px]">refresh</span>
                    Annulation en cours...
                  } @else {
                    <span class="material-icons text-[20px]">close</span>
                    Confirmer l'annulation
                  }
                </button>

                <div class="text-center mt-4">
                  <a [routerLink]="['/client/reservations', id]" class="text-gray-500 hover:text-gray-700 text-sm font-medium transition-colors">
                    ← Retour, conserver ma réservation
                  </a>
                </div>
              }

              <!-- SCENARIO B — ANNULATION TARDIVE -->
              @if (inf.isLateCancellation) {
                <!-- RED BANNER -->
                <div class="bg-red-600 text-white rounded-xl p-4 mb-4 flex items-start gap-3 shadow-sm">
                  <span class="material-icons mt-0.5">error_outline</span>
                  <div>
                    <h3 class="font-bold tracking-wide">ANNULATION TARDIVE</h3>
                    <p class="text-red-100 text-sm mt-0.5">Moins de 24h avant votre événement ({{ inf.hoursUntilEvent }}h restantes)</p>
                  </div>
                </div>

                <!-- PENALTY BOX -->
                <div class="bg-amber-50 border-2 border-amber-400 rounded-xl p-5 mb-6">
                  <h3 class="font-bold text-amber-900 mb-2 text-lg tracking-tight">Une pénalité de 10% sera appliquée</h3>
                  <p class="text-sm text-amber-800 mb-4 leading-relaxed">
                    Conformément à nos conditions générales, toute annulation à moins de 24h de l'événement entraîne une pénalité financière reportée sur votre prochain passage.
                  </p>
                  
                  <div class="bg-white/60 rounded-lg p-3 border border-amber-200/50 mb-3">
                    <table class="w-full text-sm">
                      <tr>
                        <td class="py-1 text-gray-600">Montant réservation</td>
                        <td class="py-1 text-right font-medium text-gray-900">{{ inf.totalAmount | number:'1.0-0' }} XOF</td>
                      </tr>
                      <tr>
                        <td class="py-1 text-gray-600">Pénalité (10%)</td>
                        <td class="py-1 text-right font-bold text-red-600">+ {{ inf.penaltyAmount | number:'1.0-0' }} XOF</td>
                      </tr>
                      <tr><td colspan="2"><div class="border-t border-amber-200/50 my-1"></div></td></tr>
                      <tr>
                        <td class="py-1 font-bold text-amber-900">Sur prochaine résa.</td>
                        <td class="py-1 text-right font-black text-amber-900">{{ inf.penaltyAmount | number:'1.0-0' }} XOF</td>
                      </tr>
                    </table>
                  </div>
                  <p class="text-xs text-amber-700/80 italic text-center">
                    Note : Levée automatiquement après 12 mois sans réservation
                  </p>
                </div>

                <!-- IMPACT LIST -->
                <div class="space-y-3 mb-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <div class="flex items-start gap-3 text-sm">
                    <span class="material-icons text-red-500 text-[18px] mt-0.5">cancel</span>
                    <span class="text-gray-700 font-medium">Réservation annulée immédiatement</span>
                  </div>
                  <div class="flex items-start gap-3 text-sm">
                    <span class="material-icons text-amber-500 text-[18px] mt-0.5">warning</span>
                    <span class="text-gray-700 font-medium">Pénalité de <strong>{{ inf.penaltyAmount | number:'1.0-0' }} XOF</strong> sur prochaine réservation</span>
                  </div>
                  <div class="flex items-start gap-3 text-sm">
                    <span class="material-icons text-blue-500 text-[18px] mt-0.5">info</span>
                    <span class="text-gray-600">Levée automatique après 12 mois</span>
                  </div>
                </div>

                <!-- CONSENTEMENT OBLIGATOIRE -->
                <label class="flex items-start gap-3 p-4 border-2 rounded-xl mb-6 cursor-pointer transition-colors"
                       [ngClass]="penaltyAccepted() ? 'border-red-500 bg-red-50/30' : 'border-red-200 hover:border-red-300 bg-white'">
                  <input type="checkbox" [(ngModel)]="penaltyAccepted" class="mt-1 w-5 h-5 text-red-600 border-gray-300 rounded focus:ring-red-500 cursor-pointer">
                  <span class="text-sm text-gray-800 leading-snug">
                    Je comprends et j'accepte que cette annulation tardive entraîne une pénalité de <strong>{{ inf.penaltyAmount | number:'1.0-0' }} XOF</strong> sur ma prochaine réservation.
                  </span>
                </label>

                <!-- BOUTONS -->
                <button 
                  (click)="confirmCancellation()"
                  [disabled]="!penaltyAccepted() || isCancelling()"
                  class="w-full py-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-sm transition-colors disabled:opacity-50 disabled:bg-gray-400 disabled:cursor-not-allowed flex justify-center items-center gap-2">
                  @if (isCancelling()) {
                    <span class="material-icons animate-spin text-[20px]">refresh</span>
                    Annulation en cours...
                  } @else {
                    <span class="material-icons text-[20px]">close</span>
                    Confirmer l'annulation malgré la pénalité
                  }
                </button>

                <div class="text-center mt-5">
                  <a [routerLink]="['/client/reservations', id]" class="text-gray-500 hover:text-gray-700 text-sm font-medium transition-colors inline-block pb-1 border-b border-transparent hover:border-gray-400">
                    ← Retour, conserver ma réservation
                  </a>
                </div>
              }

            </div>

          } @else if (step() === 'SUCCESS') {
            <!-- STEP SUCCESS -->
            <div class="bg-white shadow-xl rounded-2xl p-8 text-center animate-in zoom-in-95 duration-500">
              
              <div class="mx-auto w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mb-6 shadow-sm border border-emerald-100">
                <span class="material-icons text-emerald-500 text-4xl">check_circle</span>
              </div>
              
              <h2 class="text-3xl font-bold font-display text-gray-900 mb-4 tracking-tight">Réservation annulée</h2>
              
              @if (wasLateCancellation()) {
                <div class="bg-amber-50 text-amber-800 p-4 rounded-xl text-sm mb-8 border border-amber-200">
                  <span class="material-icons text-amber-500 mb-2 block text-3xl">info</span>
                  Conformément à nos conditions, une pénalité de <strong>{{ inf.penaltyAmount | number:'1.0-0' }} XOF</strong> sera applicable sur votre prochaine réservation.
                </div>
              } @else {
                <p class="text-gray-500 mb-8 max-w-sm mx-auto">
                  Votre réservation a été annulée avec succès. Aucune pénalité n'a été appliquée.
                </p>
              }

              <a routerLink="/client/reservations" class="inline-flex justify-center items-center w-full py-3.5 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-amber-500 hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-colors">
                Retour à mes réservations
              </a>
            </div>
          }

        }
      </main>
    </div>
  `
})
export class CancelReservationPageComponent implements OnInit {
  route = inject(ActivatedRoute);
  reservationService = inject(ReservationService);
  toastService = inject(ToastService);

  id = this.route.snapshot.params['id'];
  
  info = signal<CancellationInfo | null>(null);
  isLoading = signal(true);
  
  step = signal<CancellationStep>('CONFIRMATION');
  penaltyAccepted = signal(false);
  isCancelling = signal(false);
  wasLateCancellation = signal(false);

  ngOnInit() {
    if (this.id) {
      this.loadCancellationInfo(this.id);
    }
  }

  loadCancellationInfo(id: string) {
    this.isLoading.set(true);
    this.reservationService.getCancellationInfo(id).subscribe({
      next: (data) => {
        this.info.set(data);
        this.isLoading.set(false);
      },
      error: () => {
        this.toastService.error('Erreur', "Impossible de charger les informations d'annulation.");
        this.isLoading.set(false);
      }
    });
  }

  confirmCancellation() {
    const inf = this.info();
    if (!inf || this.isCancelling()) return;

    if (inf.isLateCancellation && !this.penaltyAccepted()) return;

    this.isCancelling.set(true);
    this.reservationService.cancel(this.id).subscribe({
      next: () => {
        this.wasLateCancellation.set(inf.isLateCancellation);
        this.step.set('SUCCESS');
        this.isCancelling.set(false);
      },
      error: () => {
        this.toastService.error('Erreur', "Une erreur est survenue lors de l'annulation.");
        this.isCancelling.set(false);
      }
    });
  }
}
