import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { SallesService } from '../../services/salles.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, MatIconModule],
  template: `
    <nav class="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
          <div class="flex">
            <div class="flex-shrink-0 flex items-center">
              <a routerLink="/" class="flex items-center gap-2">
                <mat-icon class="text-emerald-600">business</mat-icon>
                <span class="text-xl font-bold font-sans text-gray-900 tracking-tight">SallesConnect</span>
              </a>
            </div>
            <div class="hidden sm:ml-6 sm:flex sm:space-x-8">
              <a routerLink="/" routerLinkActive="border-emerald-500 text-gray-900" [routerLinkActiveOptions]="{exact: true}" class="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">
                Accueil
              </a>
              @if (isClient()) {
                <a routerLink="/client" routerLinkActive="border-emerald-500 text-gray-900" class="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">
                  Mon Espace
                </a>
              }
              @if (isAdmin()) {
                <a routerLink="/admin" routerLinkActive="border-emerald-500 text-gray-900" class="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">
                  Administration
                </a>
              }
            </div>
          </div>
          <div class="hidden sm:ml-6 sm:flex sm:items-center">
             <div class="flex items-center gap-4">
                <span class="text-sm text-gray-500">{{ sallesService.currentUser().name }} ({{ sallesService.currentUser().role }})</span>
                <button (click)="toggleRole()" class="text-xs px-3 py-1 bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200 transition-colors">
                  Basculer Rôle
                </button>
             </div>
          </div>
        </div>
      </div>
    </nav>
  `
})
export class NavbarComponent {
  sallesService = inject(SallesService);

  isClient() {
    return this.sallesService.currentUser().role === 'CLIENT';
  }

  isAdmin() {
    return this.sallesService.currentUser().role === 'ADMIN';
  }

  toggleRole() {
    const current = this.sallesService.currentUser().role;
    this.sallesService.setUserRole(current === 'CLIENT' ? 'ADMIN' : 'CLIENT');
  }
}
