import { Component, inject } from '@angular/core';
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { SallesService } from '../../services/salles.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, MatIconModule, DecimalPipe],
  template: `
    <div class="min-h-screen bg-gray-50 pb-12">
      <!-- Hero Section -->
      <div class="bg-white border-b border-gray-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h1 class="text-4xl font-extrabold font-sans text-gray-900 tracking-tight sm:text-5xl">
            Réservez la salle parfaite pour vos événements
          </h1>
          <p class="mt-4 max-w-2xl text-xl text-gray-500 mx-auto">
            SallesConnect vous offre les meilleurs espaces de conférence en Afrique de l'Ouest. Simplicité, confort et professionnalisme.
          </p>
        </div>
      </div>

      <!-- Liste des salles -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <h2 class="text-2xl font-bold text-gray-900 mb-6">Nos Salles Disponibles</h2>
        
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          @for (room of sallesService.rooms(); track room.id) {
            <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow flex flex-col">
              <div class="aspect-w-16 aspect-h-9 relative">
                <img [src]="room.imageUrl" [alt]="room.name" referrerpolicy="no-referrer" class="w-full h-48 object-cover">
                <div class="absolute top-4 right-4 bg-white px-3 py-1 rounded-full text-sm font-semibold text-gray-900 shadow-sm">
                  {{ room.pricePerDay | number:'1.0-0':'fr' }} XOF <span class="text-gray-500 text-xs font-normal">/jour</span>
                </div>
              </div>
              <div class="p-6 flex-1 flex flex-col">
                <h3 class="text-xl font-bold text-gray-900">{{ room.name }}</h3>
                <div class="flex items-center text-gray-500 text-sm mt-2 mb-4 gap-2">
                  <mat-icon class="text-gray-400 text-sm scale-75">group</mat-icon>
                  <span>Jusqu'à {{ room.capacity }} personnes</span>
                </div>
                <p class="text-gray-600 line-clamp-2 mb-4 flex-1">{{ room.description }}</p>
                
                <div class="flex flex-wrap gap-2 mb-6">
                  @for (amenity of room.amenities.slice(0, 3); track amenity) {
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-800">
                      {{ amenity }}
                    </span>
                  }
                  @if (room.amenities.length > 3) {
                     <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                      +{{ room.amenities.length - 3 }}
                    </span>
                  }
                </div>

                <a [routerLink]="['/room', room.id]" class="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-xl text-white bg-gray-900 hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 transition-colors">
                  Voir les détails
                </a>
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `
})
export class HomeComponent {
  sallesService = inject(SallesService);
}
