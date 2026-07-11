import { Component, inject } from '@angular/core';
import { CommonModule, DecimalPipe, DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { SallesService } from '../../services/salles.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, MatIconModule, DecimalPipe, DatePipe],
  template: `
    <div class="min-h-screen bg-gray-50 py-12">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div class="mb-8">
          <h2 class="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
            Administration SallesConnect
          </h2>
          <p class="text-gray-500 mt-1 text-sm">Gérez les demandes de réservation en attente.</p>
        </div>

        <div class="bg-white shadow-sm rounded-3xl border border-gray-100 overflow-hidden">
          <div class="px-4 py-5 sm:px-6 border-b border-gray-100 bg-gray-900 text-white">
            <h3 class="text-lg leading-6 font-medium">
              Réservations en attente d'approbation
            </h3>
          </div>
          
          @if (sallesService.adminPendingBookings().length > 0) {
            <ul class="divide-y divide-gray-100">
              @for (booking of sallesService.adminPendingBookings(); track booking.id) {
                <li class="p-6 hover:bg-gray-50 transition-colors">
                  <div class="flex items-center justify-between flex-wrap gap-4">
                    <div class="flex flex-col gap-1">
                      <p class="text-sm font-medium text-emerald-600 truncate">
                        {{ getRoomName(booking.roomId) }}
                      </p>
                      <div class="flex items-center gap-2 text-sm text-gray-500">
                        <mat-icon class="scale-75 text-gray-400">person</mat-icon>
                        <p>Client ID: {{ booking.userId }}</p>
                      </div>
                      <div class="flex items-center gap-2 text-sm text-gray-500">
                        <mat-icon class="scale-75 text-gray-400">calendar_today</mat-icon>
                        <p>Du {{ booking.startDate | date:'dd/MM/yyyy' }} au {{ booking.endDate | date:'dd/MM/yyyy' }}</p>
                      </div>
                    </div>
                    <div class="flex items-center gap-6">
                       <p class="text-sm font-bold text-gray-900">
                        {{ booking.totalAmount | number:'1.0-0':'fr' }} XOF
                      </p>
                      
                      <div class="flex gap-2">
                        <button (click)="sallesService.updateBookingStatus(booking.id, 'REJECTED')" class="inline-flex items-center px-3 py-1.5 border border-red-200 text-xs font-medium rounded-lg text-red-700 bg-red-50 hover:bg-red-100 focus:outline-none transition-colors">
                          <mat-icon class="mr-1 scale-75">close</mat-icon> Refuser
                        </button>
                        <button (click)="sallesService.updateBookingStatus(booking.id, 'APPROVED')" class="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-lg text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none transition-colors">
                          <mat-icon class="mr-1 scale-75">check</mat-icon> Approuver
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              }
            </ul>
          } @else {
            <div class="text-center py-16">
              <mat-icon class="mx-auto h-12 w-12 text-gray-300 scale-150 mb-4">task_alt</mat-icon>
              <h3 class="mt-2 text-sm font-medium text-gray-900">Tout est à jour</h3>
              <p class="mt-1 text-sm text-gray-500">Il n'y a aucune réservation en attente d'approbation actuellement.</p>
            </div>
          }
        </div>
      </div>
    </div>
  `
})
export class AdminDashboardComponent {
  sallesService = inject(SallesService);

  getRoomName(roomId: string): string {
    const room = this.sallesService.getRoomById(roomId);
    return room ? room.name : 'Salle Inconnue';
  }
}
