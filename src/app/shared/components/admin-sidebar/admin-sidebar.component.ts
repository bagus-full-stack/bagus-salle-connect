import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-admin-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <aside class="fixed inset-y-0 left-0 z-40 w-64 bg-[#1E2A3A] text-white flex flex-col h-screen">
      <!-- Logo & Badge -->
      <div class="p-6 flex items-center justify-between border-b border-white/10">
        <h1 class="text-xl font-bold font-display tracking-tight text-white">Espace</h1>
        <span class="inline-flex items-center px-2 py-1 rounded text-xs font-bold bg-amber-500 text-slate-900">
          ADMIN
        </span>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 overflow-y-auto py-4 space-y-1 px-3">
        <a routerLink="/admin/dashboard" routerLinkActive="bg-white/10 text-white" [routerLinkActiveOptions]="{exact: true}" class="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-300 hover:bg-white/5 hover:text-white transition-colors">
          <span class="material-icons text-[20px]">dashboard</span>
          <span class="text-sm font-medium">Tableau de bord</span>
        </a>
        <a routerLink="/admin/demandes" routerLinkActive="bg-white/10 text-white" class="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-300 hover:bg-white/5 hover:text-white transition-colors">
          <span class="material-icons text-[20px]">assignment</span>
          <span class="text-sm font-medium flex-1">Demandes</span>
          <span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-500 text-slate-900 text-xs font-bold">12</span>
        </a>
        <a routerLink="/admin/paiements" routerLinkActive="bg-white/10 text-white" class="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-300 hover:bg-white/5 hover:text-white transition-colors">
          <span class="material-icons text-[20px]">payments</span>
          <span class="text-sm font-medium flex-1">Paiements</span>
          <span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-blue-500 text-white text-xs font-bold">8</span>
        </a>
        <a routerLink="/admin/salles" routerLinkActive="bg-white/10 text-white" class="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-300 hover:bg-white/5 hover:text-white transition-colors">
          <span class="material-icons text-[20px]">meeting_room</span>
          <span class="text-sm font-medium">Salles</span>
        </a>
        <a routerLink="/admin/utilisateurs" routerLinkActive="bg-white/10 text-white" class="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-300 hover:bg-white/5 hover:text-white transition-colors">
          <span class="material-icons text-[20px]">people</span>
          <span class="text-sm font-medium">Utilisateurs</span>
        </a>
        <a routerLink="/admin/audit" routerLinkActive="bg-white/10 text-white" class="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-300 hover:bg-white/5 hover:text-white transition-colors">
          <span class="material-icons text-[20px]">history</span>
          <span class="text-sm font-medium">Audit</span>
        </a>
        <a routerLink="/admin/roles" routerLinkActive="bg-white/10 text-white" class="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-300 hover:bg-white/5 hover:text-white transition-colors">
          <span class="material-icons text-[20px]">security</span>
          <span class="text-sm font-medium">Rôles</span>
        </a>
        <a routerLink="/admin/analytics" routerLinkActive="bg-white/10 text-white" class="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-300 hover:bg-white/5 hover:text-white transition-colors">
          <span class="material-icons text-[20px]">analytics</span>
          <span class="text-sm font-medium">Analytics</span>
        </a>
        <a routerLink="/admin/parametres" routerLinkActive="bg-white/10 text-white" class="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-300 hover:bg-white/5 hover:text-white transition-colors">
          <span class="material-icons text-[20px]">settings</span>
          <span class="text-sm font-medium">Paramètres</span>
        </a>
      </nav>

      <!-- User Info -->
      <div class="p-4 border-t border-white/10">
        <div class="flex items-center gap-3 mb-4">
          <div class="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-sm font-bold">
            AD
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-white truncate">Admin Principal</p>
            <p class="text-xs text-gray-400 truncate">admin&#64;espace.com</p>
          </div>
        </div>
        <button class="w-full flex items-center justify-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm font-medium text-gray-300 hover:text-white transition-colors">
          <span class="material-icons text-[18px]">logout</span>
          Déconnexion
        </button>
      </div>
    </aside>
  `
})
export class AdminSidebarComponent {}
