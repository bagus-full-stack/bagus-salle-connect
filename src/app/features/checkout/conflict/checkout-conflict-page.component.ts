import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { CheckoutService, ConflictInfo } from '../../../core/services/checkout.service';

@Component({
  selector: 'app-checkout-conflict-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="min-h-screen bg-gray-50 flex flex-col">
      <!-- NAVBAR SIMPLIFIÉE -->
      <header class="bg-white border-b border-gray-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center shadow-sm">
              <span class="material-icons text-white text-[16px]">meeting_room</span>
            </div>
            <span class="text-xl font-bold font-display tracking-tight text-gray-900">WorkSpace Pro</span>
          </div>
          <a routerLink="/" class="text-gray-500 hover:text-gray-900 transition-colors text-sm font-medium">
            Retour à l'accueil
          </a>
        </div>
      </header>

      <!-- CONTENU CENTRÉ -->
      <main class="flex-1 w-full max-w-2xl mx-auto py-12 px-4 sm:px-6">
        
        @if (isLoading()) {
          <div class="flex flex-col items-center justify-center py-20">
            <span class="material-icons animate-spin text-amber-500 text-4xl mb-4">refresh</span>
            <p class="text-gray-500 font-medium">Chargement des informations...</p>
          </div>
        } @else if (info(); as inf) {
          
          <div class="bg-white shadow-xl rounded-2xl p-6 md:p-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            <!-- ILLUSTRATION -->
            <div class="flex justify-center mb-6">
              <svg viewBox="0 0 120 120" class="w-24 h-24">
                <!-- Calendar Background -->
                <rect x="20" y="25" width="80" height="75" rx="12" fill="#F8FAFC" stroke="#1E2A3A" stroke-width="4"/>
                <path d="M20 50h80" stroke="#1E2A3A" stroke-width="4"/>
                <!-- Binders -->
                <rect x="35" y="15" width="10" height="20" rx="5" fill="#1E2A3A"/>
                <rect x="75" y="15" width="10" height="20" rx="5" fill="#1E2A3A"/>
                <!-- X Mark in Red Circle -->
                <circle cx="85" cy="85" r="20" fill="#EF4444" stroke="#ffffff" stroke-width="4"/>
                <path d="M77 77l16 16m0-16L77 93" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
              </svg>
            </div>

            <div class="text-center mb-8">
              <h1 class="text-3xl font-bold font-display text-gray-900 tracking-tight mb-2">
                Ce créneau n'est plus disponible
              </h1>
              <p class="text-gray-500">
                Quelqu'un d'autre vient tout juste de réserver cette salle.
              </p>
            </div>

            <!-- CONFLICT DETAILS -->
            <div class="bg-gray-50 border border-gray-100 rounded-xl p-5 mb-6">
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div class="flex flex-col">
                  <span class="text-gray-500 text-xs mb-1">Salle demandée</span>
                  <span class="font-bold text-gray-900">{{ inf.requestedRoom.name }}</span>
                </div>
                <div class="flex flex-col">
                  <span class="text-gray-500 text-xs mb-1">Créneau demandé</span>
                  <span class="font-medium text-gray-900">
                    {{ inf.requestedSlot.startDate | date:'dd/MM/yyyy HH:mm' }}<br>
                    <span class="text-gray-400">→</span> {{ inf.requestedSlot.endDate | date:'HH:mm' }}
                  </span>
                </div>
                <div class="flex flex-col">
                  <span class="text-gray-500 text-xs mb-1">Statut</span>
                  <span class="font-bold text-red-600 flex items-center gap-1">
                    <span class="material-icons text-[16px]">cancel</span>
                    Indisponible (réservé)
                  </span>
                </div>
              </div>
            </div>

            <!-- INFO RASSURANTE -->
            <div class="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-8 flex items-start gap-3">
              <span class="material-icons text-blue-500 mt-0.5">info</span>
              <p class="text-sm text-blue-800 leading-relaxed">
                Votre demande n'a pas été enregistrée et <strong>aucun montant n'a été prélevé</strong>. Cela peut arriver lors d'une réservation simultanée.
              </p>
            </div>

            <!-- ALTERNATIVES SECTION -->
            <div>
              <h2 class="text-lg font-bold text-gray-900 mb-4 tracking-tight">Que souhaitez-vous faire ?</h2>
              
              <div class="space-y-4">
                
                <!-- CARD 1 — Autre créneau -->
                <div 
                  (click)="goToRoom(inf.requestedRoom.id)"
                  class="border border-gray-200 rounded-xl p-5 cursor-pointer hover:shadow-md hover:border-amber-300 transition-all group flex items-start gap-4 bg-white">
                  <div class="w-12 h-12 bg-amber-50 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-amber-100 transition-colors">
                    <span class="material-icons text-amber-500 text-2xl">calendar_month</span>
                  </div>
                  <div class="flex-1">
                    <h3 class="font-bold text-gray-900 mb-1">Choisir un autre créneau pour {{ inf.requestedRoom.name }}</h3>
                    <p class="text-sm text-gray-500 mb-3">Revenez à la page de la salle pour consulter les autres disponibilités.</p>
                    <button class="text-sm font-bold text-amber-600 bg-amber-50 px-3 py-1.5 rounded-lg group-hover:bg-amber-100 transition-colors">
                      Voir les disponibilités
                    </button>
                  </div>
                </div>

                <!-- CARD 2 — Autre salle -->
                @if (inf.alternativeRoom) {
                  <div class="border-2 border-emerald-300 bg-emerald-50 rounded-xl p-5 relative overflow-hidden">
                    <div class="absolute top-4 right-4">
                      <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                        <span class="material-icons text-[14px]">check_circle</span>
                        Disponible
                      </span>
                    </div>
                    
                    <div class="flex items-start gap-4">
                      <div class="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <span class="material-icons text-emerald-600 text-2xl">meeting_room</span>
                      </div>
                      <div class="flex-1 pr-24">
                        <h3 class="font-bold text-emerald-900 mb-1">
                          {{ inf.alternativeRoom.name }} 
                          <span class="text-emerald-700 text-sm font-normal">({{ inf.alternativeRoom.capacity }} places)</span>
                        </h3>
                        <p class="text-sm text-emerald-700 mb-3 font-medium">
                          Même créneau • Journée : {{ inf.alternativeRoom.fullDayPrice | number:'1.0-0' }} XOF
                        </p>
                        <button 
                          (click)="reserveAlternative(inf.alternativeRoom.id, inf.requestedSlot.startDate, inf.requestedSlot.endDate)"
                          class="text-sm font-bold text-white bg-emerald-600 px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors shadow-sm inline-flex items-center gap-2">
                          Réserver {{ inf.alternativeRoom.name }}
                          <span class="material-icons text-[16px]">arrow_forward</span>
                        </button>
                      </div>
                    </div>
                  </div>
                }

                <!-- CARD 3 — Retour accueil -->
                <div class="border border-gray-100 rounded-xl p-4 text-center mt-2 hover:bg-gray-50 transition-colors">
                  <a routerLink="/" class="text-sm font-medium text-gray-500 hover:text-gray-700 flex items-center justify-center gap-2">
                    <span class="material-icons text-[18px]">home</span>
                    Retourner à l'accueil
                  </a>
                </div>

              </div>
            </div>
          </div>
          
          <!-- NOTE FOOTER -->
          <div class="text-center mt-6">
            <p class="text-xs text-gray-400">
              Pour toute erreur, contactez : <a href="mailto:admin@sallesconnect.com" class="underline hover:text-gray-600">admin@sallesconnect.com</a>
            </p>
          </div>
        }
      </main>
    </div>
  `
})
export class CheckoutConflictPageComponent implements OnInit {
  router = inject(Router);
  checkoutService = inject(CheckoutService);

  info = signal<ConflictInfo | null>(null);
  isLoading = signal(true);

  ngOnInit() {
    this.checkoutService.getLastConflictInfo().subscribe({
      next: (data) => {
        this.info.set(data);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      }
    });
  }

  goToRoom(roomId: string) {
    this.router.navigate(['/rooms', roomId]);
  }

  reserveAlternative(roomId: string, start: string, end: string) {
    this.router.navigate(['/checkout'], { 
      queryParams: { roomId, startDate: start, endDate: end } 
    });
  }
}
