import { Component, inject, computed, signal, ChangeDetectionStrategy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-forbidden-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div class="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <!-- SVG Cadenas -->
        <div class="flex justify-center mb-6">
          <svg class="w-32 h-32 text-red-500" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M30 45V30C30 18.9543 38.9543 10 50 10C61.0457 10 70 18.9543 70 30V45" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>
            <rect x="15" y="45" width="70" height="45" rx="8" fill="currentColor"/>
            <circle cx="50" cy="67.5" r="5" fill="white"/>
            <path d="M48 70H52V80H48V70Z" fill="white"/>
          </svg>
        </div>
        
        <p class="text-sm font-semibold text-red-600 uppercase tracking-wider">Erreur 403</p>
        <h2 class="mt-2 text-3xl font-extrabold text-gray-900">Accès Restreint</h2>
        
        @if (variant() === 'ADMIN_NO_SUPER') {
          <p class="mt-4 text-sm text-gray-600">
            Cette section est réservée aux Super Administrateurs. Votre rôle actuel ne vous permet pas d'y accéder.
          </p>
          <div class="mt-6 flex flex-col gap-3">
            <a routerLink="/admin" class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-slate-900 hover:bg-slate-800">
              Retour au tableau de bord Admin
            </a>
            <a href="mailto:support@sallesconnect.com" class="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
              Contacter le support
            </a>
          </div>
        } @else if (variant() === 'NORMAL_USER_ADMIN_URL') {
          <p class="mt-4 text-sm text-gray-600">
            Vous essayez d'accéder à une interface d'administration avec un compte utilisateur standard.
          </p>
          <div class="mt-4 inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
            Rôle : {{ currentUser()?.role || 'Utilisateur' }}
          </div>
          <div class="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <a routerLink="/" class="flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-amber-500 hover:bg-amber-600">
              Aller à l'accueil
            </a>
            <a routerLink="/mon-espace" class="flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
              Mon espace client
            </a>
          </div>
        } @else {
          <p class="mt-4 text-sm text-gray-600">
            Vous devez être connecté pour accéder à cette page.
          </p>
          <div class="mt-6 flex flex-col gap-3">
            <button (click)="goToLogin()" class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-amber-500 hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500">
              Se connecter
            </button>
            <a routerLink="/auth/register" class="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500">
              Créer un compte
            </a>
          </div>
        }
      </div>
    </div>
  `
})
export class ForbiddenPageComponent implements OnInit {
  router = inject(Router);
  authService = inject(AuthService);
  
  isLoggedIn = computed(() => !!this.authService.getToken());
  // Mock current user since it doesn't exist in AuthService
  currentUser = signal<{ role: string, email: string } | null>(null);
  
  variant = computed(() => {
    if (!this.isLoggedIn()) return 'NOT_LOGGED_IN';
    const url = this.router.url;
    const role = this.currentUser()?.role;
    if (role === 'ADMIN' && url.includes('/roles')) return 'ADMIN_NO_SUPER';
    return 'NORMAL_USER_ADMIN_URL';
  });

  ngOnInit() {
    if (this.isLoggedIn()) {
      // Decode JWT or fetch user details in a real app, mocking here:
      this.currentUser.set({ role: 'USER', email: 'user@test.com' });
    }
  }

  goToLogin() {
    this.authService.storeLastUrl(this.router.url);
    this.router.navigate(['/auth/login']);
  }
}
