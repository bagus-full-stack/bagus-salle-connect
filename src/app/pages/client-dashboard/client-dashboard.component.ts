import { Component, inject } from '@angular/core';
import { CommonModule, DecimalPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { SallesService } from '../../services/salles.service';

@Component({
  selector: 'app-client-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, DecimalPipe, DatePipe],
  template: `
    <div class="min-h-screen bg-gray-50 py-12">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div class="md:flex md:items-center md:justify-between mb-8">
          <div class="flex-1 min-w-0">
            <h2 class="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
              Mon Espace Client
            </h2>
            <p class="text-gray-500 mt-1 text-sm">Bienvenue, {{ sallesService.currentUser().name }}. Retrouvez ici toutes vos réservations.</p>
          </div>
          <div class="mt-4 flex md:mt-0 md:ml-4">
            <a routerLink="/" class="inline-flex items-center px-4 py-2 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500">
              <mat-icon class="mr-2 scale-75">add</mat-icon> Nouvelle réservation
            </a>
          </div>
        </div>

        <div class="bg-white shadow-sm rounded-3xl border border-gray-100 overflow-hidden">
          <div class="px-4 py-5 sm:px-6 border-b border-gray-100 bg-gray-50/50">
            <h3 class="text-lg leading-6 font-medium text-gray-900">
              Historique des réservations
            </h3>
          </div>
          
          @if (sallesService.clientBookings().length > 0) {
            <ul class="divide-y divide-gray-100">
              @for (booking of sallesService.clientBookings(); track booking.id) {
                <li class="p-6 hover:bg-gray-50 transition-colors">
                  <div class="flex items-center justify-between">
                    <div class="flex flex-col gap-1">
                      <p class="text-sm font-medium text-emerald-600 truncate">
                        {{ getRoomName(booking.roomId) }}
                      </p>
                      <div class="flex items-center gap-2 text-sm text-gray-500">
                        <mat-icon class="scale-75 text-gray-400">calendar_today</mat-icon>
                        <p>Du {{ booking.startDate | date:'dd/MM/yyyy' }} au {{ booking.endDate | date:'dd/MM/yyyy' }}</p>
                      </div>
                    </div>
                    <div class="flex items-center gap-4">
                       <p class="text-sm font-bold text-gray-900">
                        {{ booking.totalAmount | number:'1.0-0':'fr' }} XOF
                      </p>
                      @switch (booking.status) {
                        @case ('PENDING_APPROVAL') {
                          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                            En attente
                          </span>
                        }
                        @case ('APPROVED') {
                          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            Approuvée
                          </span>
                        }
                        @case ('CONFIRMED') {
                          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                            Confirmée
                          </span>
                        }
                        @case ('REJECTED') {
                          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            Refusée
                          </span>
                        }
                      }
                    </div>
                  </div>
                </li>
              }
            </ul>
          } @else {
            <div class="text-center py-16">
              <mat-icon class="mx-auto h-12 w-12 text-gray-300 scale-150 mb-4">event_busy</mat-icon>
              <h3 class="mt-2 text-sm font-medium text-gray-900">Aucune réservation</h3>
              <p class="mt-1 text-sm text-gray-500">Vous n'avez pas encore effectué de réservation.</p>
              <div class="mt-6">
                <a routerLink="/" class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-xl text-emerald-700 bg-emerald-100 hover:bg-emerald-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500">
                  <mat-icon class="mr-2 scale-75">search</mat-icon>
                  Voir les salles
                </a>
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `
})
export class ClientDashboardComponent {
  sallesService = inject(SallesService);

  getRoomName(roomId: string): string {
    const room = this.sallesService.getRoomById(roomId);
    return room ? room.name : 'Salle Inconnue';
  }
}
