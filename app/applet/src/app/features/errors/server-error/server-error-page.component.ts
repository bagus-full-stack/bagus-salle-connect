import { Component, inject, signal, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ErrorService } from '../../../../core/services/error.service';

@Component({
  selector: 'app-server-error-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen bg-slate-50 flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8">
      
      <!-- SVG: Conference room, lights out -->
      <div class="flex justify-center mb-6 relative">
        <svg class="w-40 h-40 text-slate-800" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- Pièce -->
          <path d="M20 160L40 40H160L180 160H20Z" fill="#1e293b" />
          <!-- Table -->
          <path d="M60 140L80 100H120L140 140H60Z" fill="#334155" />
          <!-- Écran cassé/éteint -->
          <rect x="70" y="50" width="60" height="35" rx="2" fill="#0f172a" stroke="#475569" stroke-width="2"/>
          <path d="M80 60L120 75M80 75L120 60" stroke="#f59e0b" stroke-width="2" opacity="0.8"/>
          <!-- Étincelles / Warning -->
          <circle cx="100" cy="30" r="15" fill="#f59e0b" opacity="0.2" class="animate-pulse"/>
          <path d="M100 20L95 30H105L98 40" stroke="#f59e0b" stroke-width="2" stroke-linejoin="round"/>
        </svg>
      </div>

      <div class="text-center max-w-lg w-full">
        <p class="text-sm font-semibold text-amber-600 uppercase tracking-wider">Erreur 500</p>
        <h1 class="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">Quelque chose s'est mal passé</h1>
        <p class="mt-3 text-lg text-gray-600">Ce n'est pas de votre faute. Nos serveurs rencontrent un problème technique inattendu.</p>
        
        <!-- Variants based on context -->
        @if (context() === 'CHECKOUT') {
          <div class="mt-6 bg-amber-50 border-l-4 border-amber-400 p-4 text-left">
            <div class="flex">
              <div class="flex-shrink-0">
                <svg class="h-5 w-5 text-amber-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
                </svg>
              </div>
              <div class="ml-3">
                <p class="text-sm text-amber-700">
                  <span class="font-bold">Attention :</span> Veuillez vérifier <a routerLink="/mon-espace/reservations" class="underline hover:text-amber-600">Mes réservations</a> avant de resoumettre, pour éviter les doublons.
                </p>
              </div>
            </div>
          </div>
        } @else if (context() === 'UPLOAD') {
          <div class="mt-6 bg-amber-50 border-l-4 border-amber-400 p-4 text-left">
            <p class="text-sm text-amber-700 font-medium">Aucun fichier n'a été enregistré. Veuillez réessayer l'upload.</p>
          </div>
        }

        <!-- Reassurance box -->
        <div class="mt-6 bg-emerald-50 rounded-lg p-5 text-left shadow-sm border border-emerald-100">
          <ul class="space-y-3">
            <li class="flex items-start">
              <svg class="h-5 w-5 text-emerald-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
              <span class="text-sm text-emerald-800">Vos données personnelles restent entièrement sécurisées.</span>
            </li>
            <li class="flex items-start">
              <svg class="h-5 w-5 text-emerald-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
              <span class="text-sm text-emerald-800">Notre équipe technique a été automatiquement alertée.</span>
            </li>
            <li class="flex items-start">
              <svg class="h-5 w-5 text-emerald-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
              <span class="text-sm text-emerald-800">Aucune action en cours n'a été corrompue.</span>
            </li>
          </ul>
        </div>

        <div class="mt-8 flex flex-col sm:flex-row justify-center gap-4">
          @if (!showSupportMessage()) {
            <button 
              (click)="retry()" 
              [disabled]="isRetrying()"
              class="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-slate-900 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 disabled:opacity-75 disabled:cursor-not-allowed transition-all">
              @if (isRetrying()) {
                <svg class="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Tentative...
              } @else {
                <svg class="-ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Réessayer la page
              }
            </button>
          } @else {
            <a routerLink="/contact" class="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-amber-600 hover:bg-amber-700 transition-colors">
              Contactez le support
            </a>
          }
          <a routerLink="/" class="inline-flex items-center justify-center px-6 py-3 border border-gray-300 shadow-sm text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors">
            Retour à l'accueil
          </a>
        </div>
        
        <p class="mt-8 text-xs font-mono text-gray-400">Réf: ERR-{{ errorId() }}</p>
      </div>
    </div>
  `
})
export class ServerErrorPageComponent {
  errorService = inject(ErrorService);
  
  context = computed(() => {
    const url = this.errorService.getContext() || '';
    if (url.includes('/checkout')) return 'CHECKOUT';
    if (url.includes('/upload')) return 'UPLOAD';
    return 'GENERIC';
  });
  
  errorId = signal(Math.random().toString(36).substring(2, 8).toUpperCase());
  
  isRetrying = signal(false);
  retryCount = signal(0);
  showSupportMessage = computed(() => this.retryCount() >= 3);
  
  retry() {
    if (this.retryCount() >= 3) return;
    this.isRetrying.set(true);
    setTimeout(() => {
      this.retryCount.update(c => c + 1);
      this.isRetrying.set(false);
      if (this.retryCount() < 3) {
        window.location.reload();
      }
    }, 1000);
  }
}
