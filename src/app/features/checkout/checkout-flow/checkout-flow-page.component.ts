import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AppNavbarComponent } from '../../../shared/components/navbar/app-navbar.component';
import { XofPipe } from '../../../shared/pipes/xof.pipe';
import { ToastService } from '../../../core/services/toast.service';
import { RoomService } from '../../../core/services/room.service';
import { ReservationService } from '../../../core/services/reservation.service';

import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';

interface CheckoutState {
  roomId: string;
  roomName: string;
  startDate: string;
  endDate: string;
  duration: number;
  baseAmount: number;
  penaltyAmount: number;
  totalAmount: number;
  hasPendingPenalty: boolean;
}

@Component({
  selector: 'app-checkout-flow-page',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, AppNavbarComponent, XofPipe, SkeletonComponent],
  template: `
    <app-navbar variant="minimal">
      <!-- Navbar simplifiée -->
      <div class="flex items-center justify-between w-full">
        <a routerLink="/" class="flex-shrink-0 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-8 h-8 text-emerald-600">
            <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Z" />
          </svg>
          <span class="text-xl font-bold font-display text-gray-900 tracking-tight">SallesConnect</span>
        </a>
        <a [routerLink]="['/salles', state().roomId]" class="text-red-500 font-medium hover:text-red-600 transition-colors text-sm">
          Annuler la réservation
        </a>
      </div>
    </app-navbar>

    <div class="bg-gray-50 min-h-screen py-10">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <!-- Stepper -->
        <div class="flex items-center justify-center gap-0 mb-12">
          <!-- Step 1 -->
          <div class="flex items-center">
            <div class="w-10 h-10 rounded-full flex items-center justify-center font-bold font-display z-10 transition-colors"
                 [ngClass]="currentStep() >= 1 ? 'bg-amber-500 text-white' : 'bg-gray-200 text-gray-500'">
              @if (currentStep() > 1) {
                <span class="material-icons text-[20px]">check</span>
              } @else {
                1
              }
            </div>
            <span class="absolute mt-16 text-sm font-medium" [ngClass]="currentStep() >= 1 ? 'text-gray-900' : 'text-gray-500'">Récapitulatif</span>
          </div>
          
          <div class="w-24 sm:w-48 h-1 transition-colors" [ngClass]="currentStep() >= 2 ? 'bg-amber-500' : 'bg-gray-200'"></div>
          
          <!-- Step 2 -->
          <div class="flex items-center">
            <div class="w-10 h-10 rounded-full flex items-center justify-center font-bold font-display z-10 transition-colors"
                 [ngClass]="currentStep() >= 2 ? 'bg-amber-500 text-white' : 'bg-gray-200 text-gray-500'">
              @if (currentStep() > 2) {
                <span class="material-icons text-[20px]">check</span>
              } @else {
                2
              }
            </div>
            <span class="absolute mt-16 text-sm font-medium" [ngClass]="currentStep() >= 2 ? 'text-gray-900' : 'text-gray-500'">Paiement</span>
          </div>
          
          <div class="w-24 sm:w-48 h-1 transition-colors" [ngClass]="currentStep() === 3 ? 'bg-amber-500' : 'bg-gray-200'"></div>
          
          <!-- Step 3 -->
          <div class="flex items-center">
            <div class="w-10 h-10 rounded-full flex items-center justify-center font-bold font-display z-10 transition-colors"
                 [ngClass]="currentStep() === 3 ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500'">
              @if (currentStep() === 3) {
                <span class="material-icons text-[20px]">check</span>
              } @else {
                3
              }
            </div>
            <span class="absolute mt-16 text-sm font-medium" [ngClass]="currentStep() === 3 ? 'text-gray-900' : 'text-gray-500'">Confirmation</span>
          </div>
        </div>

        <!-- CONTENU DES ÉTAPES -->
        
        @if (isLoading()) {
          <div class="max-w-2xl mx-auto space-y-4">
            <app-skeleton type="reservation-card" [count]="1"></app-skeleton>
          </div>
        } @else if (error()) {
          <div class="max-w-2xl mx-auto">
            <div class="bg-red-50 border border-red-300 rounded-xl p-6 text-center">
              <p class="text-red-700 mb-4">{{ error() }}</p>
              <button (click)="retry()" class="bg-red-600 text-white px-4 py-2 rounded-lg">
                🔄 Réessayer
              </button>
            </div>
          </div>
        } @else {
          <!-- ÉTAPE 1: Récapitulatif -->
          @if (currentStep() === 1) {
          <div class="bg-white rounded-2xl shadow-sm border border-gray-100 max-w-2xl mx-auto overflow-hidden">
            <div class="bg-slate-900 px-6 py-4">
              <h2 class="text-xl font-bold font-display text-white">Votre réservation</h2>
            </div>
            
            <div class="p-6 md:p-8 space-y-8">
              <!-- Infos de base -->
              <div class="grid sm:grid-cols-2 gap-6">
                <div>
                  <p class="text-sm text-gray-500 mb-1">Salle</p>
                  <p class="text-lg font-bold text-gray-900">{{ state().roomName }}</p>
                </div>
                <div>
                  <p class="text-sm text-gray-500 mb-1">Durée</p>
                  <p class="text-lg font-bold text-gray-900">{{ state().duration }} h</p>
                </div>
                <div>
                  <p class="text-sm text-gray-500 mb-1">Début</p>
                  <p class="font-medium text-gray-900">{{ state().startDate | date:'medium' }}</p>
                </div>
                <div>
                  <p class="text-sm text-gray-500 mb-1">Fin</p>
                  <p class="font-medium text-gray-900">{{ state().endDate | date:'medium' }}</p>
                </div>
              </div>

              <hr class="border-gray-100">

              <!-- Montants -->
              <div>
                <table class="w-full text-left">
                  <tbody class="divide-y divide-gray-100">
                    <tr>
                      <td class="py-3 text-gray-600 font-medium">Base</td>
                      <td class="py-3 text-right text-gray-900 font-bold">{{ state().baseAmount | xof }}</td>
                    </tr>
                    @if (state().hasPendingPenalty) {
                      <tr>
                        <td class="py-3 text-amber-600 font-medium flex items-center gap-2">
                          Pénalité (+10%)
                        </td>
                        <td class="py-3 text-right text-amber-600 font-bold">{{ state().penaltyAmount | xof }}</td>
                      </tr>
                    }
                    <tr>
                      <td class="py-4 text-lg font-bold text-gray-900">Total TTC</td>
                      <td class="py-4 text-xl text-right text-emerald-600 font-bold">{{ state().totalAmount | xof }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              @if (state().hasPendingPenalty) {
                <div class="bg-red-50 border border-red-300 rounded-lg p-4 flex gap-3">
                  <span class="material-icons text-red-500 mt-0.5">warning</span>
                  <p class="text-red-800 text-sm font-medium">
                    ⚠️ Pénalité applicable suite à une annulation tardive précédente.
                  </p>
                </div>
              }

              <div class="flex justify-end pt-4">
                <button (click)="goToStep(2)" class="inline-flex items-center justify-center px-8 py-3 bg-amber-500 text-slate-900 font-bold rounded-xl hover:bg-amber-400 transition-colors shadow-sm text-lg">
                  Continuer <span class="material-icons ml-2">arrow_forward</span>
                </button>
              </div>
            </div>
          </div>
        }

        <!-- ÉTAPE 2: Paiement -->
        @if (currentStep() === 2) {
          <div class="max-w-2xl mx-auto space-y-8">
            <div class="flex items-center gap-4">
              <button (click)="goToStep(1)" class="w-10 h-10 rounded-full flex items-center justify-center bg-white border border-gray-200 text-gray-500 hover:text-gray-900 transition-colors shadow-sm">
                <span class="material-icons">arrow_back</span>
              </button>
              <h2 class="text-2xl font-bold font-display text-gray-900">Paiement et Confirmation</h2>
            </div>

            <!-- Sélection mode de paiement -->
            <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
              <h3 class="text-lg font-bold text-gray-900 mb-4">Mode de règlement</h3>
              <div class="grid sm:grid-cols-2 gap-4">
                
                <!-- Option Sur Place -->
                <div (click)="paymentMethod.set('SUR_PLACE')" class="relative flex flex-col p-5 border-2 rounded-xl cursor-pointer transition-all duration-200 hover:shadow-md"
                     [ngClass]="paymentMethod() === 'SUR_PLACE' ? 'border-amber-500 bg-amber-50' : 'border-gray-200 bg-white hover:border-amber-300'">
                  <div class="flex items-center justify-between mb-3">
                    <div class="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                      <span class="material-icons">payments</span>
                    </div>
                    @if (paymentMethod() === 'SUR_PLACE') {
                      <span class="material-icons text-amber-500">check_circle</span>
                    }
                  </div>
                  <h4 class="font-bold text-gray-900">Paiement sur place</h4>
                  <p class="text-sm text-gray-500 mt-1">Réglez directement le jour de votre événement (espèces ou carte).</p>
                </div>

                <!-- Option Chèque -->
                <div (click)="paymentMethod.set('CHEQUE')" class="relative flex flex-col p-5 border-2 rounded-xl cursor-pointer transition-all duration-200 hover:shadow-md"
                     [ngClass]="paymentMethod() === 'CHEQUE' ? 'border-amber-500 bg-amber-50' : 'border-gray-200 bg-white hover:border-amber-300'">
                  <div class="flex items-center justify-between mb-3">
                    <div class="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                      <span class="material-icons">account_balance</span>
                    </div>
                    @if (paymentMethod() === 'CHEQUE') {
                      <span class="material-icons text-amber-500">check_circle</span>
                    }
                  </div>
                  <h4 class="font-bold text-gray-900">Paiement par chèque</h4>
                  <p class="text-sm text-gray-500 mt-1">Dépôt du chèque avant le jour J. Pièce d'identité requise.</p>
                </div>
              </div>

              <!-- Zone Expand Chèque -->
              @if (paymentMethod() === 'CHEQUE') {
                <div class="mt-6 space-y-6 animate-fade-in-up">
                  <div class="bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-800">
                    <p class="font-bold mb-1">Informations pour le chèque :</p>
                    <p>Ordre : <strong>SallesConnect SARL</strong></p>
                    <p>Banque : <strong>Coris Bank International</strong></p>
                    <p class="mt-2 text-xs text-blue-600">Veuillez uploader une copie du chèque et de votre pièce d'identité pour valider la demande.</p>
                  </div>

                  <!-- Uploads -->
                  <div class="grid sm:grid-cols-2 gap-4">
                    <!-- Chèque -->
                    <div class="border-2 border-dashed border-gray-300 rounded-xl p-4 min-h-32 flex flex-col items-center justify-center text-center relative hover:border-amber-500 hover:bg-amber-50 transition-colors"
                         (dragover)="onDragOver($event)" (drop)="onDrop($event, 'cheque')">
                      <input type="file" (change)="onFileChange($event, 'cheque')" class="absolute inset-0 w-full h-full opacity-0 cursor-pointer" accept="image/*,.pdf">
                      @if (chequeFile()) {
                        <span class="material-icons text-emerald-500 mb-2">task</span>
                        <p class="text-sm font-medium text-gray-900 truncate w-full px-2">{{ chequeFile()?.name }}</p>
                        <p class="text-xs text-gray-500">{{ (chequeFile()!.size / 1024 / 1024).toFixed(2) }} MB</p>
                        <button (click)="chequeFile.set(null); $event.preventDefault();" class="mt-2 text-xs text-red-500 font-medium hover:underline z-10 relative">Retirer</button>
                      } @else {
                        <span class="material-icons text-gray-400 mb-2">upload_file</span>
                        <p class="text-sm font-medium text-gray-700">Scan du chèque</p>
                        <p class="text-xs text-gray-500 mt-1">Glissez ou cliquez</p>
                      }
                    </div>

                    <!-- ID -->
                    <div class="border-2 border-dashed border-gray-300 rounded-xl p-4 min-h-32 flex flex-col items-center justify-center text-center relative hover:border-amber-500 hover:bg-amber-50 transition-colors"
                         (dragover)="onDragOver($event)" (drop)="onDrop($event, 'id')">
                      <input type="file" (change)="onFileChange($event, 'id')" class="absolute inset-0 w-full h-full opacity-0 cursor-pointer" accept="image/*,.pdf">
                      @if (idFile()) {
                        <span class="material-icons text-emerald-500 mb-2">task</span>
                        <p class="text-sm font-medium text-gray-900 truncate w-full px-2">{{ idFile()?.name }}</p>
                        <p class="text-xs text-gray-500">{{ (idFile()!.size / 1024 / 1024).toFixed(2) }} MB</p>
                        <button (click)="idFile.set(null); $event.preventDefault();" class="mt-2 text-xs text-red-500 font-medium hover:underline z-10 relative">Retirer</button>
                      } @else {
                        <span class="material-icons text-gray-400 mb-2">badge</span>
                        <p class="text-sm font-medium text-gray-700">Pièce d'identité</p>
                        <p class="text-xs text-gray-500 mt-1">Glissez ou cliquez</p>
                      }
                    </div>
                  </div>
                </div>
              }
            </div>

            <!-- Consentements -->
            <form [formGroup]="consentsForm" class="space-y-4">
              <!-- Case 1: Politique Annulation -->
              <div class="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-4 transition-colors" [ngClass]="{'ring-2 ring-red-500': consentsForm.get('cancellationPolicy')?.invalid && consentsForm.get('cancellationPolicy')?.touched}">
                <div class="flex items-center h-5 mt-1">
                  <input type="checkbox" formControlName="cancellationPolicy" class="w-5 h-5 text-amber-600 bg-white border-gray-300 rounded focus:ring-amber-500 cursor-pointer">
                </div>
                <div>
                  <label class="text-sm font-medium text-slate-900 cursor-pointer">
                    J'accepte la politique d'annulation : pénalité de 10% si annulation moins de 24h avant l'événement.
                  </label>
                  <a routerLink="/comment-ca-marche" target="_blank" class="block text-sm text-amber-600 hover:text-amber-700 font-medium mt-1">
                    Lire la politique complète
                  </a>
                </div>
              </div>

              <!-- Case 2: RGPD -->
              <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-4 transition-colors" [ngClass]="{'ring-2 ring-red-500': consentsForm.get('gdpr')?.invalid && consentsForm.get('gdpr')?.touched}">
                <div class="flex items-center h-5 mt-1">
                  <input type="checkbox" formControlName="gdpr" class="w-5 h-5 text-blue-600 bg-white border-gray-300 rounded focus:ring-blue-500 cursor-pointer">
                </div>
                <div>
                  <label class="text-sm font-medium text-slate-900 cursor-pointer">
                    J'accepte le traitement de mes données personnelles dans le cadre de cette réservation, conformément au RGPD.
                  </label>
                  <a routerLink="/rgpd" target="_blank" class="block text-sm text-blue-600 hover:text-blue-700 font-medium mt-1">
                    Politique de confidentialité
                  </a>
                </div>
              </div>
            </form>

            <!-- Submit -->
            <button 
              (click)="submitReservation()"
              [disabled]="!canSubmit() || isSubmitting()"
              class="w-full flex justify-center items-center py-4 border border-transparent text-lg font-bold rounded-xl text-slate-900 bg-amber-500 hover:bg-amber-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md">
              @if (isSubmitting()) {
                <span class="material-icons animate-spin mr-2">refresh</span>
                Envoi en cours...
              } @else {
                Soumettre ma demande
              }
            </button>
          </div>
        }

        <!-- ÉTAPE 3: Confirmation -->
        @if (currentStep() === 3) {
          <div class="max-w-lg mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center animate-fade-in-up">
            <div class="w-20 h-20 mx-auto bg-green-100 rounded-full flex items-center justify-center text-green-500 mb-6 animate-bounce" style="animation-iteration-count: 1;">
              <span class="material-icons text-5xl">check</span>
            </div>
            
            <h2 class="text-2xl sm:text-3xl font-bold font-display text-gray-900 mb-2">Demande envoyée avec succès !</h2>
            <p class="text-gray-600 mb-6">Votre demande de réservation a bien été enregistrée.</p>
            
            <div class="inline-block bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 mb-8">
              <span class="text-sm text-gray-500 mr-2">Référence :</span>
              <span class="font-mono font-bold text-gray-900">#{{ reservationRef() }}</span>
            </div>
            
            <div class="bg-blue-50 text-blue-800 rounded-xl p-4 text-sm text-left mb-8 border border-blue-100">
              <h3 class="font-bold mb-2 flex items-center"><span class="material-icons text-[18px] mr-1">info</span> Prochaines étapes</h3>
              <ul class="list-disc pl-5 space-y-1">
                <li>Un email récapitulatif vient de vous être envoyé.</li>
                <li>Notre équipe va examiner votre demande dans les plus brefs délais.</li>
                <li>Vous serez notifié dès que le statut de votre réservation changera.</li>
              </ul>
            </div>
            
            <div class="flex flex-col gap-3">
              <a routerLink="/mon-espace" class="w-full inline-flex justify-center items-center py-3 px-4 border border-transparent text-base font-bold rounded-xl text-slate-900 bg-amber-500 hover:bg-amber-400 transition-colors shadow-sm">
                Voir mes réservations
              </a>
              <a routerLink="/" class="w-full inline-flex justify-center items-center py-3 px-4 border-2 border-gray-200 text-base font-bold rounded-xl text-gray-700 bg-white hover:bg-gray-50 transition-colors">
                Retour à l'accueil
              </a>
            </div>
          </div>
        }
        }

      </div>
    </div>

    <!-- Styles additionnels pour animation -->
    <style>
      .animate-fade-in-up {
        animation: fadeInUp 0.4s ease-out forwards;
      }
      @keyframes fadeInUp {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
      }
    </style>
  `
})
export class CheckoutFlowPageComponent implements OnInit {
  route = inject(ActivatedRoute);
  router = inject(Router);
  fb = inject(FormBuilder);
  toastService = inject(ToastService);
  roomService = inject(RoomService);
  reservationService = inject(ReservationService);

  // État initial bidon, à remplir via queryParams dans la vraie vie
  state = signal<CheckoutState>({
    roomId: '',
    roomName: 'Chargement...',
    startDate: '',
    endDate: '',
    duration: 0,
    baseAmount: 0,
    penaltyAmount: 0,
    totalAmount: 0,
    hasPendingPenalty: false
  });

  currentStep = signal<1 | 2 | 3>(1);
  paymentMethod = signal<'SUR_PLACE' | 'CHEQUE' | null>(null);
  
  consentsForm = this.fb.group({
    cancellationPolicy: [false, Validators.requiredTrue],
    gdpr: [false, Validators.requiredTrue]
  });

  consentsValid = computed(() => this.consentsForm.valid);
  isLoading = signal(true);
  error = signal<string | null>(null);
  isSubmitting = signal(false);
  reservationRef = signal('');

  chequeFile = signal<File | null>(null);
  idFile = signal<File | null>(null);

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.loadData(params);
    });
  }

  retry() {
    this.error.set(null);
    this.isLoading.set(true);
    this.loadData(this.route.snapshot.queryParams);
  }

  loadData(params: any) {
    const roomId = params['roomId'];
    const start = params['start'];
    const end = params['end'];

    if (!roomId || !start || !end) {
      this.error.set('Informations de réservation manquantes.');
      this.isLoading.set(false);
      return;
    }

    this.roomService.getById(roomId).subscribe({
      next: (room) => {
        const d1 = new Date(start);
        const d2 = new Date(end);
        const duration = Math.ceil((d2.getTime() - d1.getTime()) / (1000 * 60 * 60));
        
        let baseAmount = 0;
        if (duration >= 8) baseAmount = room.fullDayPrice;
        else if (duration >= 4) baseAmount = room.halfDayPrice;
        else baseAmount = room.hourlyPrice * duration;

        const hasPendingPenalty = Math.random() > 0.5;
        const penaltyAmount = hasPendingPenalty ? baseAmount * 0.10 : 0;
        const totalHT = baseAmount + penaltyAmount;
        const totalTTC = totalHT * 1.18; // TVA 18%

        this.state.set({
          roomId,
          roomName: room.name,
          startDate: start,
          endDate: end,
          duration,
          baseAmount: baseAmount * 1.18, 
          penaltyAmount: penaltyAmount * 1.18,
          totalAmount: totalTTC,
          hasPendingPenalty
        });
        this.isLoading.set(false);
      },
      error: () => {
        this.error.set('Impossible de récupérer les détails de la salle.');
        this.isLoading.set(false);
      }
    });
  }

  goToStep(step: 1 | 2 | 3) {
    if (step === 2 && this.currentStep() === 1) {
      this.currentStep.set(2);
    } else if (step === 1 && this.currentStep() === 2) {
      this.currentStep.set(1);
    }
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
  }

  onDrop(event: DragEvent, type: 'cheque' | 'id') {
    event.preventDefault();
    if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
      const file = event.dataTransfer.files[0];
      this.handleFile(file, type);
    }
  }

  onFileChange(event: Event, type: 'cheque' | 'id') {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.handleFile(input.files[0], type);
    }
  }

  private handleFile(file: File, type: 'cheque' | 'id') {
    // Vérifier type MIME etc. (simplifié ici)
    if (type === 'cheque') this.chequeFile.set(file);
    if (type === 'id') this.idFile.set(file);
  }

  canSubmit(): boolean {
    if (!this.consentsValid()) return false;
    if (!this.paymentMethod()) return false;
    if (this.paymentMethod() === 'CHEQUE' && (!this.chequeFile() || !this.idFile())) return false;
    return true;
  }

  submitReservation() {
    if (this.consentsForm.invalid) {
      this.consentsForm.markAllAsTouched();
      return;
    }

    if (!this.canSubmit()) return;

    this.isSubmitting.set(true);

    const payload = {
      ...this.state(),
      paymentMethod: this.paymentMethod(),
      // Envoyer les fichiers si chèque (FormData dans la vraie vie)
    };

    this.reservationService.create(payload).subscribe({
      next: (res) => {
        this.reservationRef.set(res.ref);
        this.currentStep.set(3);
        this.isSubmitting.set(false);
      },
      error: (err) => {
        this.isSubmitting.set(false);
        if (err.status === 409) {
          this.router.navigate(['/checkout/conflict']);
        } else {
          this.toastService.error('Erreur', 'Une erreur est survenue lors de la réservation.');
        }
      }
    });
  }
}
