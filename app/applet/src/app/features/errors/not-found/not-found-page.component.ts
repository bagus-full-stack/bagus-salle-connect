import { Component, inject, signal, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-not-found-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen bg-gray-50 flex flex-col">
      <!-- Navbar simplifiée -->
      <nav class="bg-white border-b border-gray-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between h-16">
            <div class="flex">
              <a routerLink="/" class="flex-shrink-0 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-8 h-8 text-amber-500">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Z" />
                </svg>
                <span class="font-bold text-xl text-gray-900 tracking-tight">SallesConnect</span>
              </a>
            </div>
            <div class="flex items-center">
              <a routerLink="/" class="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">Retour à l'accueil</a>
            </div>
          </div>
        </div>
      </nav>

      <!-- Main Content -->
      <main class="flex-grow flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
        <div class="max-w-max mx-auto text-center">
          <!-- SVG Illustré 404 -->
          <div class="flex justify-center mb-8">
            <svg class="w-48 h-48 text-slate-900" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Mur -->
              <rect x="20" y="20" width="160" height="160" rx="4" fill="#f8fafc" stroke="currentColor" stroke-width="4"/>
              <!-- Porte -->
              <rect x="60" y="40" width="80" height="140" fill="#0f172a"/>
              <!-- Plaque 404 -->
              <rect x="75" y="70" width="50" height="20" rx="2" fill="#f59e0b"/>
              <text x="100" y="84" fill="#ffffff" font-size="12" font-family="monospace" font-weight="bold" text-anchor="middle">404</text>
              <!-- Poignée -->
              <circle cx="125" cy="110" r="4" fill="#cbd5e1"/>
              <!-- Ombre bas -->
              <path d="M20 180h160v4H20z" fill="#cbd5e1"/>
            </svg>
          </div>
          
          <div class="sm:flex sm:flex-col sm:items-center">
            <p class="text-sm font-semibold text-amber-500 uppercase tracking-wider">Erreur 404</p>
            <h1 class="mt-2 text-4xl font-extrabold text-gray-900 tracking-tight sm:text-5xl">Cette page est introuvable</h1>
            <p class="mt-4 text-base text-gray-500 max-w-lg mx-auto">Veuillez vérifier l'URL dans la barre d'adresse, ou utiliser les liens ci-dessous pour revenir sur le bon chemin.</p>
          </div>
          
          <div class="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            @if (isAdminUrl()) {
              <a routerLink="/admin" class="inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-white bg-amber-500 hover:bg-amber-600 transition-colors shadow-sm">
                Tableau de bord Admin
              </a>
              <a routerLink="/admin/salles" class="inline-flex items-center justify-center px-5 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors shadow-sm">
                Gestion des Salles
              </a>
            } @else {
              <a routerLink="/" class="inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-white bg-amber-500 hover:bg-amber-600 transition-colors shadow-sm">
                Retour à l'accueil
              </a>
              <a routerLink="/salles/disponibilite" class="inline-flex items-center justify-center px-5 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors shadow-sm">
                Nos salles
              </a>
              @if (isLoggedIn()) {
                <a routerLink="/mon-espace" class="inline-flex items-center justify-center px-5 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors shadow-sm">
                  Mon espace
                </a>
              } @else {
                <a routerLink="/auth/login" class="inline-flex items-center justify-center px-5 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors shadow-sm">
                  Se connecter
                </a>
              }
            }
          </div>
        </div>
      </main>
      
      <!-- Footer contact -->
      <footer class="bg-white border-t border-gray-200 py-8">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-gray-500">
          <p>Besoin d'aide ? <a routerLink="/contact" class="font-medium text-amber-600 hover:text-amber-500">Contactez le support</a>.</p>
        </div>
      </footer>
    </div>
  `
})
export class NotFoundPageComponent {
  router = inject(Router);
  authService = inject(AuthService);
  
  isLoggedIn = computed(() => !!this.authService.getToken());
  isAdminUrl = computed(() => this.router.url.startsWith('/admin'));
}
