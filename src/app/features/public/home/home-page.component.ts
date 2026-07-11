import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AppNavbarComponent } from '../../../shared/components/navbar/app-navbar.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { XofPipe } from '../../../shared/pipes/xof.pipe';
import { RoomService, Room } from '../../../core/services/room.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [CommonModule, RouterLink, AppNavbarComponent, SkeletonComponent, XofPipe],
  template: `
    <app-navbar variant="public"></app-navbar>

    <!-- Hero Section -->
    <section class="min-h-[70vh] flex items-center bg-gradient-to-br from-slate-900 to-slate-800 text-white relative overflow-hidden">
      <!-- Decorative background element -->
      <div class="absolute inset-0 opacity-10 pointer-events-none">
        <svg class="absolute right-0 top-0 h-full w-1/2 transform translate-x-1/3" viewBox="0 0 100 100" preserveAspectRatio="none" fill="currentColor">
          <polygon points="0,100 100,0 100,100" />
        </svg>
      </div>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full py-20">
        <div class="max-w-3xl">
          <h1 class="text-4xl sm:text-5xl lg:text-6xl font-bold font-display tracking-tight leading-tight mb-6">
            Réservez votre salle de conférence en quelques clics
          </h1>
          <p class="text-lg sm:text-xl text-slate-300 mb-10 max-w-2xl">
            Des espaces modernes, équipés et confortables pour vos réunions, séminaires et événements professionnels en Afrique de l'Ouest.
          </p>
          <div class="flex flex-wrap gap-4">
            <a href="#salles" class="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-semibold rounded-xl text-slate-900 bg-amber-500 hover:bg-amber-400 transition-colors shadow-sm">
              Découvrir les salles
            </a>
            <a href="#comment-ca-marche" class="inline-flex items-center justify-center px-6 py-3 border-2 border-white/20 text-base font-semibold rounded-xl text-white hover:bg-white/10 transition-colors shadow-sm">
              Comment ça marche
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- Salles Section -->
    <section id="salles" class="py-20 bg-gray-50 scroll-mt-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <h2 class="text-3xl font-bold font-display text-slate-900 mb-4">Nos salles disponibles</h2>
          <p class="text-gray-600 max-w-2xl mx-auto">Trouvez l'espace idéal qui correspond à vos besoins en capacité et équipements.</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
          @if (isLoading()) {
             <!-- Loading Skeleton -->
             <app-skeleton type="reservation-card" [count]="3"></app-skeleton>
          } @else {
            @for (room of rooms(); track room.id) {
              <!-- Room Card -->
              <div class="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden hover:shadow-xl transition-shadow duration-300 flex flex-col">
                <div class="relative aspect-video">
                  <img [src]="room.primaryImageUrl" [alt]="room.name" referrerpolicy="no-referrer" class="w-full h-full object-cover">
                  <div class="absolute top-4 left-4 flex gap-2">
                    <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500 text-slate-900 shadow-sm">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-4 h-4 mr-1">
                        <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
                      </svg>
                      Jusqu'à {{ room.capacity }} pers.
                    </span>
                    <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-white/90 text-slate-700 shadow-sm backdrop-blur-sm">
                      {{ room.category }}
                    </span>
                  </div>
                </div>
                
                <div class="p-6 flex-1 flex flex-col">
                  <div class="flex justify-between items-start mb-4 gap-4">
                    <h3 class="text-2xl font-bold font-display text-slate-900">{{ room.name }}</h3>
                  </div>
                  <div class="mb-4">
                      <p class="text-emerald-600 font-bold text-lg leading-none">{{ room.fullDayPrice | xof }}</p>
                      <p class="text-gray-500 text-sm mt-1">/ journée</p>
                      <p class="text-gray-400 text-xs mt-0.5">{{ room.hourlyPrice | xof }} / heure</p>
                  </div>
                  
                  <p class="text-gray-600 mb-6 flex-1 line-clamp-2">{{ room.description }}</p>
                  
                  <!-- Équipements -->
                  <div class="mb-6">
                    <div class="flex flex-wrap gap-2">
                      @for (equip of room.equipment.slice(0, 4); track equip.id) {
                        <div class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gray-50 border border-gray-100 text-gray-600" [title]="equip.name">
                           <span class="material-icons text-sm">{{ equip.iconName }}</span>
                        </div>
                      }
                      @if (room.equipment.length > 4) {
                        <div class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-gray-600 text-xs font-medium">
                          +{{ room.equipment.length - 4 }}
                        </div>
                      }
                    </div>
                  </div>
                  
                  <div class="flex flex-col gap-4 pt-6 border-t border-gray-100">
                    <div class="flex-1 w-full flex items-center justify-between bg-gray-50 rounded-lg p-2 px-3 border border-gray-200">
                      <div class="flex items-center gap-2 text-sm text-gray-700">
                        <span class="material-icons text-gray-400 text-[18px]">phone</span>
                        <span class="font-medium">{{ room.contactPhone }}</span>
                      </div>
                      <button (click)="copyPhone(room.contactPhone)" class="text-gray-400 hover:text-emerald-600 transition-colors" title="Copier le numéro">
                        <span class="material-icons text-[18px]">content_copy</span>
                      </button>
                    </div>
                    
                    <div class="flex gap-2 w-full">
                      <a [routerLink]="['/salles', room.id]" class="flex-1 inline-flex justify-center items-center px-4 py-2 border border-slate-300 text-sm font-medium rounded-lg text-slate-700 bg-white hover:bg-gray-50 transition-colors">
                        Voir les détails
                      </a>
                      <a [routerLink]="['/salles', room.id]" fragment="reserver" class="flex-1 inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-slate-900 bg-amber-500 hover:bg-amber-400 shadow-sm transition-colors">
                        Réserver
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            }
          }
        </div>
      </div>
    </section>

    <!-- Comment ça marche -->
    <section id="comment-ca-marche" class="py-20 bg-white scroll-mt-16 border-t border-gray-100">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <h2 class="text-3xl font-bold font-display text-slate-900 mb-4">Comment ça marche ?</h2>
          <p class="text-gray-600 max-w-2xl mx-auto">Réservez votre espace en trois étapes simples et rapides.</p>
        </div>

        <div class="relative">
          <!-- Connecting line -->
          <div class="hidden md:block absolute top-8 left-0 w-full h-0.5 border-t-2 border-dashed border-gray-200 z-0"></div>
          
          <div class="flex flex-col md:flex-row gap-10 md:gap-8 relative z-10">
            <!-- Step 1 -->
            <div class="flex-1 flex flex-col items-center text-center">
              <div class="w-16 h-16 rounded-full bg-slate-900 text-white flex items-center justify-center text-2xl font-bold font-display shadow-lg mb-6 ring-4 ring-white">
                1
              </div>
              <h3 class="text-xl font-bold text-slate-900 mb-3">Choisissez une salle</h3>
              <p class="text-gray-600">Parcourez notre catalogue et trouvez la salle adaptée à vos besoins et à votre budget.</p>
            </div>
            
            <!-- Step 2 -->
            <div class="flex-1 flex flex-col items-center text-center">
              <div class="w-16 h-16 rounded-full bg-slate-900 text-white flex items-center justify-center text-2xl font-bold font-display shadow-lg mb-6 ring-4 ring-white">
                2
              </div>
              <h3 class="text-xl font-bold text-slate-900 mb-3">Vérifiez la disponibilité</h3>
              <p class="text-gray-600">Sélectionnez vos dates et heures pour consulter la disponibilité en temps réel.</p>
            </div>
            
            <!-- Step 3 -->
            <div class="flex-1 flex flex-col items-center text-center">
              <div class="w-16 h-16 rounded-full bg-slate-900 text-white flex items-center justify-center text-2xl font-bold font-display shadow-lg mb-6 ring-4 ring-white">
                3
              </div>
              <h3 class="text-xl font-bold text-slate-900 mb-3">Confirmez la réservation</h3>
              <p class="text-gray-600">Réglez en ligne de manière sécurisée et recevez votre confirmation instantanément.</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Footer -->
    <footer class="bg-slate-900 text-slate-300 py-12 border-t border-slate-800">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
        <div class="flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6 text-amber-500">
            <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Z" />
          </svg>
          <span class="text-lg font-bold font-display text-white">SallesConnect</span>
        </div>
        
        <div class="flex gap-6 text-sm">
          <a routerLink="/rgpd" class="hover:text-white transition-colors">RGPD</a>
          <a routerLink="/cgu" class="hover:text-white transition-colors">CGU</a>
          <a routerLink="/contact" class="hover:text-white transition-colors">Contact</a>
        </div>
        
        <p class="text-sm text-slate-500">
          &copy; {{ currentYear }} SallesConnect. Tous droits réservés.
        </p>
      </div>
    </footer>
  `
})
export class HomePageComponent implements OnInit {
  roomService = inject(RoomService);
  toastService = inject(ToastService);
  
  rooms = signal<Room[]>([]);
  isLoading = signal(true);
  currentYear = new Date().getFullYear();

  ngOnInit() {
    this.roomService.getAll().subscribe({
      next: (data) => {
        this.rooms.set(data);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
        this.toastService.error('Erreur', 'Impossible de charger les salles');
      }
    });
  }

  copyPhone(phone: string) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(phone).then(() => {
        this.toastService.success('Copié !', 'Le numéro de téléphone a été copié dans le presse-papiers.', 3000);
      });
    }
  }
}
