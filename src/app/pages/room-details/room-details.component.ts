import { Component, inject, computed } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { SallesService } from '../../services/salles.service';

@Component({
  selector: 'app-room-details',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, DecimalPipe],
  template: `
    <div class="min-h-screen bg-gray-50 py-12">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        @if (room()) {
          <div class="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
            <div class="h-96 relative">
              <img [src]="room()?.imageUrl" [alt]="room()?.name" referrerpolicy="no-referrer" class="w-full h-full object-cover">
              <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
              <div class="absolute bottom-8 left-8 text-white">
                <h1 class="text-4xl font-bold tracking-tight">{{ room()?.name }}</h1>
                <div class="flex items-center mt-4 text-white/90 gap-4">
                  <span class="flex items-center gap-1.5"><mat-icon class="scale-90">group</mat-icon> Capacité: {{ room()?.capacity }} personnes</span>
                  <span class="flex items-center gap-1.5"><mat-icon class="scale-90">payments</mat-icon> {{ room()?.pricePerDay | number:'1.0-0':'fr' }} XOF / jour</span>
                </div>
              </div>
            </div>
            
            <div class="p-8 lg:p-12 flex flex-col lg:flex-row gap-12">
              <div class="flex-1">
                <h2 class="text-2xl font-bold text-gray-900 mb-4">Description</h2>
                <p class="text-gray-600 leading-relaxed text-lg">{{ room()?.description }}</p>
                
                <h2 class="text-2xl font-bold text-gray-900 mt-12 mb-6">Équipements inclus</h2>
                <ul class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  @for (amenity of room()?.amenities; track amenity) {
                    <li class="flex items-center gap-3 text-gray-700 bg-gray-50 p-3 rounded-xl border border-gray-100">
                      <mat-icon class="text-emerald-500">check_circle</mat-icon>
                      {{ amenity }}
                    </li>
                  }
                </ul>
              </div>
              
              <div class="w-full lg:w-96">
                <div class="bg-gray-50 rounded-2xl p-6 border border-gray-100 sticky top-24">
                  <h3 class="text-xl font-bold text-gray-900 mb-6">Réserver cette salle</h3>
                  <div class="space-y-4 mb-8 text-gray-600">
                    <p class="flex items-start gap-3 text-sm">
                      <mat-icon class="text-gray-400">info</mat-icon>
                      <span>La réservation est soumise à validation par nos équipes. Vous recevrez une notification sous 24h.</span>
                    </p>
                  </div>
                  <a [routerLink]="['/checkout', room()?.id]" class="w-full inline-flex justify-center items-center px-6 py-3 border border-transparent text-base font-medium rounded-xl text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500">
                    Procéder à la réservation
                  </a>
                </div>
              </div>
            </div>
          </div>
        } @else {
          <div class="text-center py-24">
            <h2 class="text-2xl font-bold text-gray-900">Salle introuvable</h2>
            <p class="text-gray-500 mt-2">La salle que vous recherchez n'existe pas ou n'est plus disponible.</p>
            <a routerLink="/" class="mt-6 inline-flex items-center text-emerald-600 hover:text-emerald-500 font-medium">
              <mat-icon class="mr-2">arrow_back</mat-icon> Retour à l'accueil
            </a>
          </div>
        }
      </div>
    </div>
  `
})
export class RoomDetailsComponent {
  sallesService = inject(SallesService);
  route = inject(ActivatedRoute);

  roomId = computed(() => this.route.snapshot.paramMap.get('id'));
  room = computed(() => this.roomId() ? this.sallesService.getRoomById(this.roomId()!) : null);
}
