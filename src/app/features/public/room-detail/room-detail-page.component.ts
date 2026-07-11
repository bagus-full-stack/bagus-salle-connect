import { Component, inject, signal, computed, OnInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AppNavbarComponent } from '../../../shared/components/navbar/app-navbar.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { XofPipe } from '../../../shared/pipes/xof.pipe';
import { ToastService } from '../../../core/services/toast.service';
import { RoomService, RoomDetail, Equipment, RoomImage } from '../../../core/services/room.service';
// import { AuthService } from '../../../core/services/auth.service';

interface PriceEstimate { duration: number; amount: number; amountTTC: number; }

@Component({
  selector: 'app-room-detail-page',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, AppNavbarComponent, SkeletonComponent, XofPipe],
  template: `
    <app-navbar variant="public"></app-navbar>

    <div class="bg-gray-50 min-h-screen pb-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        <!-- Breadcrumb -->
        <nav class="flex items-center text-sm text-gray-500 mb-8">
          <a routerLink="/" class="hover:text-emerald-600 transition-colors">Accueil</a>
          <span class="mx-2 material-icons text-[16px]">chevron_right</span>
          <a routerLink="/" fragment="salles" class="hover:text-emerald-600 transition-colors">Nos salles</a>
          @if (room()) {
            <span class="mx-2 material-icons text-[16px]">chevron_right</span>
            <span class="text-gray-900 font-medium">{{ room()?.name }}</span>
          }
        </nav>

        @if (isLoading()) {
          <div class="grid lg:grid-cols-[2fr_1fr] gap-8">
            <div class="space-y-8">
               <app-skeleton type="chart" class="w-full aspect-video rounded-xl overflow-hidden"></app-skeleton>
               <app-skeleton type="kpi-card" [count]="3"></app-skeleton>
            </div>
            <div>
               <app-skeleton type="reservation-card" class="h-96"></app-skeleton>
            </div>
          </div>
        } @else if (error()) {
          <div class="bg-red-50 border border-red-300 rounded-xl p-6 text-center">
            <p class="text-red-700 mb-4">{{ error() }}</p>
            <button (click)="retry()" 
                    class="bg-red-600 text-white px-4 py-2 rounded-lg">
              🔄 Réessayer
            </button>
          </div>
        } @else if (room()) {
          <!-- Layout 2 colonnes -->
          <div class="grid lg:grid-cols-[2fr_1fr] gap-8">
            
            <!-- Colonne Gauche -->
            <div class="space-y-10">
              
              <!-- Galerie d'images -->
              <div class="space-y-4">
                <div class="aspect-video bg-gray-200 rounded-xl overflow-hidden relative group">
                  <img [src]="selectedImage()" [alt]="room()?.name" referrerpolicy="no-referrer" class="w-full h-full object-cover transition-opacity duration-300 cursor-zoom-in">
                </div>
                
                <div class="grid grid-cols-4 sm:flex sm:flex-row gap-4 overflow-x-auto pb-2">
                  @for (img of room()?.images; track img.id; let i = $index) {
                    @if (i < 4) {
                      <div (click)="selectedImage.set(img.url)" class="relative h-20 sm:w-32 flex-shrink-0 cursor-pointer rounded-lg overflow-hidden border-2 transition-colors" [class.border-emerald-500]="selectedImage() === img.url" [class.border-transparent]="selectedImage() !== img.url">
                        <img [src]="img.url" referrerpolicy="no-referrer" class="w-full h-full object-cover hover:opacity-80 transition-opacity">
                        
                        @if (i === 3 && room()!.images.length > 4) {
                          <div class="absolute inset-0 bg-black/50 flex items-center justify-center backdrop-blur-[2px]">
                            <span class="text-white font-medium text-lg">+{{ room()!.images.length - 4 }}</span>
                          </div>
                        }
                      </div>
                    }
                  }
                </div>
              </div>

              <!-- Infos Salle -->
              <div>
                <h1 class="text-4xl font-bold font-display text-gray-900 mb-4">{{ room()?.name }}</h1>
                <div class="flex flex-wrap items-center gap-3 mb-6">
                  <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-amber-500 text-slate-900">
                    <span class="material-icons text-[18px] mr-1">group</span>
                    Jusqu'à {{ room()?.capacity }} pers.
                  </span>
                  <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700 border border-gray-200">
                    {{ room()?.category }}
                  </span>
                  <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium" [class.bg-emerald-100]="room()?.isAvailable" [class.text-emerald-700]="room()?.isAvailable" [class.bg-red-100]="!room()?.isAvailable" [class.text-red-700]="!room()?.isAvailable">
                    {{ room()?.isAvailable ? 'Disponible' : 'Indisponible' }}
                  </span>
                </div>
                
                <div class="prose max-w-none text-gray-600">
                  <p class="text-lg leading-relaxed">{{ room()?.description }}</p>
                </div>
              </div>

              <!-- Équipements -->
              <div>
                <h2 class="text-2xl font-bold text-gray-900 mb-6">Équipements inclus</h2>
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  @for (equip of room()?.equipment; track equip.id) {
                    <div class="bg-white border border-gray-100 rounded-xl p-4 flex flex-col items-center justify-center text-center gap-2 hover:shadow-md transition-shadow">
                      <span class="material-icons text-3xl text-emerald-600">{{ equip.iconName }}</span>
                      <span class="text-sm font-medium text-gray-700">{{ equip.name }}</span>
                    </div>
                  }
                </div>
              </div>

              <!-- Tarification -->
              <div>
                <h2 class="text-2xl font-bold text-gray-900 mb-6">Tarification</h2>
                <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                  <div class="overflow-x-auto">
                    <table class="w-full text-left text-sm">
                      <thead class="bg-gray-50 text-gray-500 font-medium">
                        <tr>
                          <th class="px-6 py-4">Formule</th>
                          <th class="px-6 py-4">Durée</th>
                          <th class="px-6 py-4">Tarif HT</th>
                          <th class="px-6 py-4 text-emerald-600 font-bold">Total TTC XOF</th>
                        </tr>
                      </thead>
                      <tbody class="divide-y divide-gray-100">
                        <tr class="hover:bg-amber-50/50 transition-colors" [class.bg-amber-50]="duration() > 0 && duration() < 4">
                          <td class="px-6 py-4 font-medium text-gray-900">Horaire</td>
                          <td class="px-6 py-4 text-gray-600">1 heure</td>
                          <td class="px-6 py-4 text-gray-600">{{ room()?.hourlyPrice | xof }}</td>
                          <td class="px-6 py-4 text-emerald-600 font-bold">{{ room()?.hourlyPrice! * 1.18 | xof }}</td>
                        </tr>
                        <tr class="hover:bg-amber-50/50 transition-colors" [class.bg-amber-50]="duration() >= 4 && duration() < 8">
                          <td class="px-6 py-4 font-medium text-gray-900">Demi-journée</td>
                          <td class="px-6 py-4 text-gray-600">4 heures</td>
                          <td class="px-6 py-4 text-gray-600">{{ room()?.halfDayPrice | xof }}</td>
                          <td class="px-6 py-4 text-emerald-600 font-bold">{{ room()?.halfDayPrice! * 1.18 | xof }}</td>
                        </tr>
                        <tr class="hover:bg-amber-50/50 transition-colors" [class.bg-amber-50]="duration() >= 8">
                          <td class="px-6 py-4 font-medium text-gray-900">Journée</td>
                          <td class="px-6 py-4 text-gray-600">8 heures</td>
                          <td class="px-6 py-4 text-gray-600">{{ room()?.fullDayPrice | xof }}</td>
                          <td class="px-6 py-4 text-emerald-600 font-bold">{{ room()?.fullDayPrice! * 1.18 | xof }}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <!-- Politique d'annulation -->
              <div class="bg-blue-50 border-l-4 border-blue-500 rounded-r-xl p-6">
                <div class="flex gap-4">
                  <span class="material-icons text-blue-500 mt-1">info</span>
                  <div>
                    <h3 class="text-blue-900 font-bold mb-2">Politique d'annulation</h3>
                    <p class="text-blue-800 text-sm mb-3 leading-relaxed">
                      L'annulation est gratuite jusqu'à 48h avant le début de la réservation. En cas d'annulation tardive, une pénalité de 10% ou plus peut être appliquée selon les conditions.
                    </p>
                    <a routerLink="/comment-ca-marche" class="text-blue-600 text-sm font-bold hover:underline inline-flex items-center">
                      En savoir plus <span class="material-icons text-[16px] ml-1">arrow_forward</span>
                    </a>
                  </div>
                </div>
              </div>
              
            </div>

            <!-- Colonne Droite (Widget) -->
            <div>
              <div class="sticky top-24 bg-white shadow-xl rounded-2xl p-6 border border-gray-100">
                <h3 class="text-2xl font-bold font-display text-gray-900 mb-6">Réserver cette salle</h3>
                
                <div class="space-y-4 mb-6">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Début</label>
                    <input type="datetime-local" [ngModel]="startDate()" (ngModelChange)="startDate.set($event)" class="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow">
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Fin</label>
                    <input type="datetime-local" [ngModel]="endDate()" (ngModelChange)="endDate.set($event)" class="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow">
                  </div>
                </div>

                @if (duration() > 0) {
                  <div class="bg-gray-50 rounded-xl p-4 mb-6 border border-gray-100">
                    <div class="flex justify-between items-center mb-2">
                      <span class="text-sm text-gray-500">Durée estimée</span>
                      <span class="font-medium text-gray-900">{{ duration() }} h</span>
                    </div>
                    <div class="flex justify-between items-center pt-2 border-t border-gray-200">
                      <span class="text-sm font-medium text-gray-700">Total TTC estimé</span>
                      <span class="text-xl font-bold text-emerald-600">{{ estimatedPrice().amountTTC | xof }}</span>
                    </div>
                  </div>
                }

                @if (pendingPenalty()) {
                  <div class="bg-amber-50 border border-amber-300 rounded-lg p-3 mb-6 flex gap-2">
                    <span class="material-icons text-amber-600 text-[20px]">warning</span>
                    <span class="text-sm text-amber-800 font-medium">⚠️ Pénalité de 10% applicable suite à une annulation récente.</span>
                  </div>
                }

                <button 
                  (click)="goToCheckout()" 
                  [disabled]="!room()?.isAvailable"
                  class="w-full flex justify-center items-center px-6 py-4 border border-transparent text-lg font-bold rounded-xl text-slate-900 bg-amber-500 hover:bg-amber-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm">
                  Faire une demande
                </button>
                
                <p class="text-center text-xs text-gray-400 mt-3 font-medium">
                  Soumis à validation administrateur
                </p>

                <div class="my-6 border-t border-gray-100"></div>

                <div class="flex items-center justify-between bg-slate-50 rounded-xl p-3 border border-slate-100">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                      <span class="material-icons">headset_mic</span>
                    </div>
                    <div>
                      <p class="text-xs text-gray-500 font-medium">Besoin d'aide ?</p>
                      <p class="text-sm font-bold text-slate-900">{{ room()?.contactPhone }}</p>
                    </div>
                  </div>
                  <button (click)="copyPhone(room()?.contactPhone || '')" class="text-gray-400 hover:text-emerald-600 transition-colors p-2" title="Copier le numéro">
                    <span class="material-icons">content_copy</span>
                  </button>
                </div>
              </div>
            </div>
            
          </div>
        }
      </div>
    </div>
  `
})
export class RoomDetailPageComponent implements OnInit {
  route = inject(ActivatedRoute);
  router = inject(Router);
  roomService = inject(RoomService);
  toastService = inject(ToastService);
  // authService = inject(AuthService); // for checking user penalty, commented for now

  roomId = this.route.snapshot.params['id'];
  room = signal<RoomDetail | null>(null);
  isLoading = signal(true);
  error = signal<string | null>(null);
  
  selectedImage = signal<string>('');
  
  startDate = signal<string>('');
  endDate = signal<string>('');
  
  pendingPenalty = signal(false);

  // Calcule la durée en heures
  duration = computed(() => {
    const start = this.startDate();
    const end = this.endDate();
    if (!start || !end) return 0;
    
    const d1 = new Date(start);
    const d2 = new Date(end);
    if (d2 <= d1) return 0;
    
    const diffMs = d2.getTime() - d1.getTime();
    return Math.ceil(diffMs / (1000 * 60 * 60));
  });

  // Estime le prix en fonction de la durée
  estimatedPrice = computed<PriceEstimate>(() => {
    const r = this.room();
    const h = this.duration();
    if (!r || h === 0) return { duration: 0, amount: 0, amountTTC: 0 };
    
    let amount = 0;
    // Simple logic: if >= 8h -> full day. if >=4h -> half day. else -> hourly
    // Note: This is an estimation. Real logic should handle multiple days etc.
    if (h >= 8) {
      const days = Math.floor(h / 8);
      const remainingHours = h % 8;
      amount = (days * r.fullDayPrice) + (remainingHours * r.hourlyPrice);
    } else if (h >= 4) {
      amount = r.halfDayPrice + ((h - 4) * r.hourlyPrice);
    } else {
      amount = h * r.hourlyPrice;
    }
    
    return {
      duration: h,
      amount: amount,
      amountTTC: amount * 1.18 // TVA 18%
    };
  });

  ngOnInit() {
    this.loadData();

    // Handle fragment navigation if 'reserver' is in URL
    this.route.fragment.subscribe(frag => {
      if (frag === 'reserver') {
         // Optionally scroll to the widget or set focus
      }
    });
  }

  retry() {
    this.error.set(null);
    this.isLoading.set(true);
    this.loadData();
  }

  loadData() {
    this.roomService.getById(this.roomId).subscribe({
      next: (data) => {
        this.room.set(data);
        if (data.images.length > 0) {
          const primary = data.images.find(img => img.isPrimary) || data.images[0];
          this.selectedImage.set(primary.url);
        }
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set(err.status === 404 ? 'La salle demandée n\'existe pas ou n\'est plus disponible.' : 'Impossible de charger les détails de la salle');
        this.isLoading.set(false);
        this.toastService.error('Erreur', 'Impossible de charger les détails de la salle');
      }
    });
  }

  copyPhone(phone: string) {
    if (!phone) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(phone).then(() => {
        this.toastService.success('Copié !', 'Le numéro de téléphone a été copié dans le presse-papiers.', 3000);
      });
    }
  }

  goToCheckout() {
    if (this.duration() <= 0) {
      this.toastService.error('Erreur', 'Veuillez sélectionner des dates valides.');
      return;
    }
    this.router.navigate(['/checkout'], { 
      queryParams: { 
        roomId: this.roomId, 
        start: this.startDate(), 
        end: this.endDate() 
      } 
    });
  }
}
