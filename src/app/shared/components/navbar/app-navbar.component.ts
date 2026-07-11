import { Component, Input, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
// Dummy NotificationService for compilation, you might need to create it later if needed
// import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <nav class="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
          <div class="flex items-center gap-4">
            <!-- Logo -->
            <a routerLink="/" class="flex-shrink-0 flex items-center gap-2">
               <!-- Heroicon BuildingOffice -->
               <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-8 h-8 text-emerald-600">
                <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Z" />
              </svg>
              <span class="text-xl font-bold font-display text-gray-900 tracking-tight">SallesConnect</span>
            </a>
            
            @if (variant === 'admin') {
              <span class="bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full text-xs font-medium ml-2 border border-gray-200">
                Administration
              </span>
            }
          </div>

          <div class="hidden sm:ml-6 sm:flex sm:items-center sm:space-x-8">
            <!-- PUBLIC LINKS -->
            @if (variant === 'public') {
              <a routerLink="/" routerLinkActive="border-emerald-500 text-gray-900" [routerLinkActiveOptions]="{exact: true}" class="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">Accueil</a>
              <a routerLink="/salles/disponibilite" routerLinkActive="border-emerald-500 text-gray-900" class="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">Disponibilité</a>
              <a routerLink="/comment-ca-marche" routerLinkActive="border-emerald-500 text-gray-900" class="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">Comment ça marche</a>
              
              <div class="flex items-center gap-4 ml-4">
                <a routerLink="/auth/login" class="text-sm font-medium text-gray-700 hover:text-emerald-600">Connexion</a>
                <a routerLink="/auth/register" class="text-sm font-medium bg-emerald-600 text-white px-4 py-2 rounded-xl hover:bg-emerald-700 transition-colors">Inscription</a>
              </div>
            }

            <!-- CLIENT LINKS -->
            @if (variant === 'client') {
              <a routerLink="/mon-espace" routerLinkActive="border-emerald-500 text-gray-900" [routerLinkActiveOptions]="{exact: true}" class="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">Tableau de bord</a>
              <a routerLink="/mon-espace/factures" routerLinkActive="border-emerald-500 text-gray-900" class="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">Factures</a>
              
              <!-- Notifications -->
              <a routerLink="/mon-espace/notifications" class="relative p-2 text-gray-400 hover:text-gray-500 transition-colors ml-4 rounded-full hover:bg-gray-100">
                <span class="sr-only">Voir les notifications</span>
                <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
                </svg>
                <!-- Badge (simulated) -->
                <span class="absolute top-1.5 right-1.5 block h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white"></span>
              </a>

              <!-- User Profile Dropdown Simulation -->
              <div class="relative ml-3">
                <button type="button" (click)="toggleDropdown()" class="flex max-w-xs items-center rounded-full bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2" id="user-menu-button">
                  <span class="sr-only">Ouvrir menu utilisateur</span>
                  <div class="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-medium">
                    JD
                  </div>
                </button>
                @if (dropdownOpen()) {
                  <div class="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                    <a routerLink="/mon-espace/profil" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Profil</a>
                    <a routerLink="/" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Déconnexion</a>
                  </div>
                }
              </div>
            }

            <!-- ADMIN LINKS -->
            @if (variant === 'admin') {
               <a routerLink="/admin" routerLinkActive="border-emerald-500 text-gray-900" [routerLinkActiveOptions]="{exact: true}" class="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">Tableau de bord</a>
               <a routerLink="/admin/demandes" routerLinkActive="border-emerald-500 text-gray-900" class="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">Demandes</a>
               <a routerLink="/admin/salles" routerLinkActive="border-emerald-500 text-gray-900" class="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">Salles</a>
               
               <div class="ml-4 flex items-center gap-3">
                 <span class="text-sm text-gray-500 font-medium">Admin User</span>
                 <a routerLink="/" class="text-sm font-medium text-red-600 hover:text-red-800 bg-red-50 px-3 py-1.5 rounded-lg transition-colors">Déconnexion</a>
               </div>
            }

            <!-- MINIMAL LINKS (Content Projection) -->
            @if (variant === 'minimal') {
              <ng-content></ng-content>
            }
          </div>

          <!-- Mobile menu button -->
          <div class="flex items-center sm:hidden">
            <button type="button" class="inline-flex items-center justify-center rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-emerald-500">
              <span class="sr-only">Ouvrir menu principal</span>
              <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </nav>
  `
})
export class AppNavbarComponent {
  @Input() variant: 'public' | 'client' | 'admin' | 'minimal' = 'public';
  
  dropdownOpen = signal(false);

  toggleDropdown() {
    this.dropdownOpen.update(v => !v);
  }
}
