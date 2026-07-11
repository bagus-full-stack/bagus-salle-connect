import { Component, inject, computed, signal } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { SallesService } from '../../services/salles.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, MatIconModule, DecimalPipe],
  template: `
    <div class="min-h-screen bg-gray-50 py-12">
      <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        @if (room()) {
          <div class="mb-8">
            <a [routerLink]="['/room', room()?.id]" class="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-700">
              <mat-icon class="mr-1 scale-75">arrow_back</mat-icon> Retour à la salle
            </a>
          </div>

          <div class="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
            <div class="p-8 border-b border-gray-100 bg-gray-900 text-white">
              <h1 class="text-2xl font-bold tracking-tight">Finaliser la réservation</h1>
              <p class="mt-2 text-gray-400">{{ room()?.name }}</p>
            </div>

            <div class="p-8">
              @if (isSuccess()) {
                <div class="text-center py-12">
                  <div class="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-emerald-100 mb-6">
                    <mat-icon class="text-emerald-600 text-3xl h-8 w-8 flex items-center justify-center">check_circle</mat-icon>
                  </div>
                  <h2 class="text-2xl font-bold text-gray-900 mb-2">Demande envoyée !</h2>
                  <p class="text-gray-500 mb-8 max-w-md mx-auto">Votre demande de réservation a été enregistrée avec succès. Notre équipe vous confirmera la disponibilité sous peu.</p>
                  <button (click)="goToDashboard()" class="inline-flex justify-center items-center px-6 py-3 border border-transparent text-base font-medium rounded-xl text-white bg-gray-900 hover:bg-gray-800 transition-colors">
                    Aller à mon tableau de bord
                  </button>
                </div>
              } @else {
                <form [formGroup]="bookingForm" (ngSubmit)="onSubmit()">
                  <div class="space-y-6">
                    <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div>
                        <label for="startDate" class="block text-sm font-medium text-gray-700 mb-1">Date de début</label>
                        <input type="date" id="startDate" formControlName="startDate" class="block w-full rounded-xl border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 sm:text-sm px-4 py-3 border bg-gray-50">
                        @if (bookingForm.get('startDate')?.invalid && bookingForm.get('startDate')?.touched) {
                          <p class="mt-1 text-sm text-red-600">La date de début est requise.</p>
                        }
                      </div>

                      <div>
                        <label for="endDate" class="block text-sm font-medium text-gray-700 mb-1">Date de fin</label>
                        <input type="date" id="endDate" formControlName="endDate" class="block w-full rounded-xl border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 sm:text-sm px-4 py-3 border bg-gray-50">
                        @if (bookingForm.get('endDate')?.invalid && bookingForm.get('endDate')?.touched) {
                          <p class="mt-1 text-sm text-red-600">La date de fin est requise.</p>
                        }
                      </div>
                    </div>

                    <div class="bg-gray-50 p-6 rounded-2xl border border-gray-100 mt-8">
                      <h3 class="text-lg font-medium text-gray-900 mb-4">Résumé de la tarification</h3>
                      <div class="flex justify-between items-center text-sm text-gray-600 mb-2">
                        <span>Tarif journalier</span>
                        <span>{{ room()?.pricePerDay | number:'1.0-0':'fr' }} XOF</span>
                      </div>
                      <div class="flex justify-between items-center text-sm text-gray-600 mb-4 pb-4 border-b border-gray-200">
                        <span>Nombre de jours estimés</span>
                        <span>{{ estimatedDays() }}</span>
                      </div>
                      <div class="flex justify-between items-center text-lg font-bold text-gray-900">
                        <span>Total estimé</span>
                        <span>{{ estimatedTotal() | number:'1.0-0':'fr' }} XOF</span>
                      </div>
                    </div>

                    @if (sallesService.error()) {
                      <div class="rounded-xl bg-red-50 p-4 border border-red-100">
                        <div class="flex">
                          <div class="flex-shrink-0">
                            <mat-icon class="h-5 w-5 text-red-400">error</mat-icon>
                          </div>
                          <div class="ml-3">
                            <h3 class="text-sm font-medium text-red-800">Erreur</h3>
                            <div class="mt-2 text-sm text-red-700">
                              <p>{{ sallesService.error() }}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    }

                    <div class="pt-6">
                      <button type="submit" [disabled]="bookingForm.invalid || sallesService.isLoading()" class="w-full inline-flex justify-center items-center px-6 py-4 border border-transparent text-base font-bold rounded-xl text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed">
                        @if (sallesService.isLoading()) {
                          <mat-icon class="animate-spin mr-2 scale-75">autorenew</mat-icon> Traitement en cours...
                        } @else {
                          Confirmer la demande
                        }
                      </button>
                    </div>
                  </div>
                </form>
              }
            </div>
          </div>
        } @else {
           <div class="text-center py-24">
            <h2 class="text-2xl font-bold text-gray-900">Salle introuvable</h2>
            <a routerLink="/" class="mt-6 inline-flex items-center text-emerald-600 hover:text-emerald-500 font-medium">
              <mat-icon class="mr-2">arrow_back</mat-icon> Retour à l'accueil
            </a>
          </div>
        }
      </div>
    </div>
  `
})
export class CheckoutComponent {
  sallesService = inject(SallesService);
  route = inject(ActivatedRoute);
  router = inject(Router);
  fb = inject(FormBuilder);

  roomId = computed(() => this.route.snapshot.paramMap.get('id'));
  room = computed(() => this.roomId() ? this.sallesService.getRoomById(this.roomId()!) : null);
  
  isSuccess = signal(false);

  bookingForm = this.fb.group({
    startDate: ['', Validators.required],
    endDate: ['', Validators.required]
  });

  estimatedDays = computed(() => {
    const start = this.bookingForm.get('startDate')?.value;
    const end = this.bookingForm.get('endDate')?.value;
    if (!start || !end) return 1;
    const startDate = new Date(start);
    const endDate = new Date(end);
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) return 1;
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    return Math.max(1, diffDays); // At least 1 day
  });

  estimatedTotal = computed(() => {
    const currentRoom = this.room();
    if (!currentRoom) return 0;
    return currentRoom.pricePerDay * this.estimatedDays();
  });

  constructor() {
    // Update computed values when form changes
    this.bookingForm.valueChanges.subscribe(() => {
      // Trigger change detection for computed properties reliant on form values
      this.estimatedDays();
    });
  }

  onSubmit() {
    if (this.bookingForm.invalid) return;

    const { startDate, endDate } = this.bookingForm.value;
    if (this.roomId() && startDate && endDate) {
      this.sallesService.createBooking(this.roomId()!, startDate, endDate);
      
      // Simuler l'attente de la fin du chargement puis afficher le succès
      const checkLoading = setInterval(() => {
        if (!this.sallesService.isLoading() && !this.sallesService.error()) {
          this.isSuccess.set(true);
          clearInterval(checkLoading);
        } else if (!this.sallesService.isLoading() && this.sallesService.error()) {
          clearInterval(checkLoading);
        }
      }, 100);
    }
  }

  goToDashboard() {
    this.router.navigate(['/client']);
  }
}
