import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AdminService, AdminUserRow, UserDetailPanel } from '../../../core/services/admin.service';

@Component({
  selector: 'app-admin-users-page',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen bg-gray-50 flex flex-col">
      <!-- HEADER ADMIN -->
      <header class="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <a routerLink="/admin" class="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center hover:bg-gray-200 transition-colors">
              <span class="material-icons text-gray-600 text-[18px]">arrow_back</span>
            </a>
            <h1 class="text-xl font-bold font-display text-gray-900 tracking-tight">Utilisateurs</h1>
          </div>
          <div class="flex gap-3">
            <button class="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-bold rounded-lg transition-colors flex items-center gap-2">
              <span class="material-icons text-[18px]">download</span> Exporter
            </button>
          </div>
        </div>
      </header>

      <main class="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <!-- KPI STRIP -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div class="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex flex-col">
            <span class="text-sm font-bold text-gray-500 uppercase tracking-wider mb-1">Total Utilisateurs</span>
            <span class="text-3xl font-display font-bold text-gray-900">{{ pagination().total }}</span>
          </div>
          <div class="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex flex-col">
            <span class="text-sm font-bold text-gray-500 uppercase tracking-wider mb-1">Professionnels</span>
            <span class="text-3xl font-display font-bold text-emerald-600">45</span>
          </div>
          <div class="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex flex-col">
            <span class="text-sm font-bold text-gray-500 uppercase tracking-wider mb-1">Comptes Bloqués</span>
            <span class="text-3xl font-display font-bold text-red-600">2</span>
          </div>
          <div class="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex flex-col">
            <span class="text-sm font-bold text-gray-500 uppercase tracking-wider mb-1">Pénalités en cours</span>
            <span class="text-3xl font-display font-bold text-amber-600">5</span>
          </div>
        </div>

        <!-- FILTERS -->
        <div class="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-6 flex flex-col md:flex-row gap-4 items-end">
          <div class="flex-1 w-full relative">
            <span class="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">search</span>
            <input type="text" [ngModel]="searchTerm()" (ngModelChange)="onSearchChange($event)" placeholder="Rechercher un utilisateur (nom, email)..." 
                   class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500">
          </div>
          <div class="w-full md:w-48">
            <select [ngModel]="statusFilter()" (ngModelChange)="onStatusFilterChange($event)" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 bg-white">
              <option value="ALL">Tous les statuts</option>
              <option value="ACTIVE">Actifs</option>
              <option value="BLOCKED">Bloqués</option>
              <option value="INACTIVE">Inactifs</option>
            </select>
          </div>
        </div>

        <!-- TABLE -->
        <div class="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm text-gray-600">
              <thead class="bg-gray-50 text-xs uppercase font-bold text-gray-500 border-b border-gray-200">
                <tr>
                  <th class="px-6 py-4">Utilisateur</th>
                  <th class="px-6 py-4">Type</th>
                  <th class="px-6 py-4">Email</th>
                  <th class="px-6 py-4">Statut</th>
                  <th class="px-6 py-4 text-center">Résas</th>
                  <th class="px-6 py-4 text-center">Pénalité</th>
                  <th class="px-6 py-4">Dernière Co.</th>
                  <th class="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                @for (user of users(); track user.id) {
                  <tr class="hover:bg-gray-50 transition-colors" [class.border-l-4]="user.accountStatus === 'BLOCKED'" [class.border-l-red-500]="user.accountStatus === 'BLOCKED'">
                    <td class="px-6 py-4">
                      <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs">
                          {{ user.initials }}
                        </div>
                        <div>
                          <div class="font-bold text-gray-900">{{ user.name }}</div>
                          <div class="text-xs text-gray-500">{{ user.email }}</div>
                        </div>
                      </div>
                    </td>
                    <td class="px-6 py-4">
                      @if (user.accountType === 'PROFESSIONNEL') {
                        <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">PRO</span>
                      } @else {
                        <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">Particulier</span>
                      }
                    </td>
                    <td class="px-6 py-4">
                      @if (user.isEmailVerified) {
                        <span class="material-icons text-emerald-500 text-[18px]">verified</span>
                      } @else {
                        <span class="material-icons text-amber-500 text-[18px]" title="Non vérifié">warning</span>
                      }
                    </td>
                    <td class="px-6 py-4">
                      @if (user.accountStatus === 'ACTIVE') {
                        <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">Actif</span>
                      } @else if (user.accountStatus === 'BLOCKED') {
                        <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">Bloqué</span>
                      } @else {
                        <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">Inactif</span>
                      }
                    </td>
                    <td class="px-6 py-4 text-center font-bold text-gray-900">{{ user.reservationCount }}</td>
                    <td class="px-6 py-4 text-center">
                      @if (user.hasPendingPenalty) {
                        <span class="material-icons text-amber-500 text-[20px]" title="Pénalité en cours">warning</span>
                      } @else {
                        <span class="text-gray-300">-</span>
                      }
                    </td>
                    <td class="px-6 py-4 text-xs">{{ user.lastLoginAt | date:'dd/MM/yyyy HH:mm' }}</td>
                    <td class="px-6 py-4 text-right">
                      <div class="flex items-center justify-end gap-2">
                        @if (user.accountStatus === 'BLOCKED') {
                          <button (click)="unblockUser(user.id)" class="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded transition-colors" title="Débloquer">
                            <span class="material-icons text-[18px]">check_circle</span>
                          </button>
                        }
                        @if (!user.isEmailVerified) {
                          <button class="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors" title="Renvoyer l'email">
                            <span class="material-icons text-[18px]">mail</span>
                          </button>
                        }
                        <button (click)="openDetailPanel(user.id)" class="p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded transition-colors" title="Voir les détails">
                          <span class="material-icons text-[18px]">visibility</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                }
                @if (users().length === 0 && !isLoading()) {
                  <tr>
                    <td colspan="8" class="px-6 py-12 text-center text-gray-500">
                      Aucun utilisateur trouvé
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          
          <!-- PAGINATION -->
          <div class="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <span class="text-sm text-gray-500">
              Page {{ pagination().page }} sur {{ pagination().totalPages }} ({{ pagination().total }} résultats)
            </span>
            <div class="flex gap-2">
              <button [disabled]="pagination().page <= 1" (click)="loadPage(pagination().page - 1)" 
                      class="px-3 py-1.5 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 transition-colors">
                Précédent
              </button>
              <button [disabled]="pagination().page >= pagination().totalPages" (click)="loadPage(pagination().page + 1)"
                      class="px-3 py-1.5 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 transition-colors">
                Suivant
              </button>
            </div>
          </div>
        </div>
      </main>

      <!-- DETAIL PANEL OVERLAY -->
      @if (showPanel()) {
        <div class="fixed inset-0 bg-black/30 z-40 backdrop-blur-sm transition-opacity" (click)="closeDetailPanel()"></div>
        
        <!-- SIDE PANEL -->
        <div class="fixed right-0 top-0 h-full w-full max-w-md md:max-w-lg bg-white shadow-2xl z-50 overflow-y-auto transform transition-transform duration-300 translate-x-0 border-l border-gray-200 flex flex-col">
          @if (isDetailLoading()) {
            <div class="flex-1 flex items-center justify-center">
              <span class="material-icons animate-spin text-amber-500 text-4xl">refresh</span>
            </div>
          } @else if (userDetail(); as detail) {
            <!-- Panel Header -->
            <div class="bg-gray-50 border-b border-gray-200 px-6 py-6 sticky top-0 z-10">
              <div class="flex justify-between items-start mb-4">
                <div class="flex gap-4 items-center">
                  <div class="w-14 h-14 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-xl">
                    {{ detail.profile.initials }}
                  </div>
                  <div>
                    <h2 class="text-xl font-bold font-display text-gray-900">{{ detail.profile.name }}</h2>
                    <div class="text-sm text-gray-500">{{ detail.profile.email }}</div>
                  </div>
                </div>
                <button (click)="closeDetailPanel()" class="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-200 rounded-full transition-colors">
                  <span class="material-icons">close</span>
                </button>
              </div>
              <div class="flex gap-2">
                @if (detail.profile.accountType === 'PROFESSIONNEL') {
                  <span class="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-bold rounded">PRO</span>
                }
                @if (detail.profile.accountStatus === 'ACTIVE') {
                  <span class="px-2 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded">Actif</span>
                } @else if (detail.profile.accountStatus === 'BLOCKED') {
                  <span class="px-2 py-1 bg-red-100 text-red-800 text-xs font-bold rounded">Bloqué</span>
                }
                @if (detail.profile.hasPendingPenalty) {
                  <span class="px-2 py-1 bg-amber-100 text-amber-800 text-xs font-bold rounded">Pénalité</span>
                }
              </div>
            </div>

            <!-- TABS -->
            <div class="px-6 border-b border-gray-200 flex gap-6 overflow-x-auto">
              <button (click)="activeDetailTab.set('profil')" [class.border-amber-500]="activeDetailTab() === 'profil'" [class.text-amber-600]="activeDetailTab() === 'profil'" [class.border-transparent]="activeDetailTab() !== 'profil'" [class.text-gray-500]="activeDetailTab() !== 'profil'" class="py-3 text-sm font-bold border-b-2 hover:text-gray-900 transition-colors whitespace-nowrap">Profil</button>
              <button (click)="activeDetailTab.set('reservations')" [class.border-amber-500]="activeDetailTab() === 'reservations'" [class.text-amber-600]="activeDetailTab() === 'reservations'" [class.border-transparent]="activeDetailTab() !== 'reservations'" [class.text-gray-500]="activeDetailTab() !== 'reservations'" class="py-3 text-sm font-bold border-b-2 hover:text-gray-900 transition-colors whitespace-nowrap">Réservations ({{ detail.reservations.length }})</button>
              <button (click)="activeDetailTab.set('factures')" [class.border-amber-500]="activeDetailTab() === 'factures'" [class.text-amber-600]="activeDetailTab() === 'factures'" [class.border-transparent]="activeDetailTab() !== 'factures'" [class.text-gray-500]="activeDetailTab() !== 'factures'" class="py-3 text-sm font-bold border-b-2 hover:text-gray-900 transition-colors whitespace-nowrap">Factures ({{ detail.invoices.length }})</button>
              <button (click)="activeDetailTab.set('audit')" [class.border-amber-500]="activeDetailTab() === 'audit'" [class.text-amber-600]="activeDetailTab() === 'audit'" [class.border-transparent]="activeDetailTab() !== 'audit'" [class.text-gray-500]="activeDetailTab() !== 'audit'" class="py-3 text-sm font-bold border-b-2 hover:text-gray-900 transition-colors whitespace-nowrap">Audit</button>
            </div>

            <!-- TAB CONTENT -->
            <div class="flex-1 p-6">
              
              <!-- Profil -->
              @if (activeDetailTab() === 'profil') {
                <div class="space-y-6">
                  <!-- Info Grid -->
                  <div>
                    <h3 class="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Informations Générales</h3>
                    <div class="bg-gray-50 p-4 rounded-xl space-y-3 text-sm">
                      <div class="grid grid-cols-3">
                        <span class="text-gray-500">ID Client</span>
                        <span class="col-span-2 font-mono text-gray-900">{{ detail.profile.id }}</span>
                      </div>
                      <div class="grid grid-cols-3">
                        <span class="text-gray-500">Email</span>
                        <span class="col-span-2 font-medium text-gray-900 flex items-center gap-2">
                          {{ detail.profile.email }}
                          @if (detail.profile.isEmailVerified) { <span class="material-icons text-emerald-500 text-[14px]">verified</span> }
                        </span>
                      </div>
                      @if (detail.profile.phone) {
                        <div class="grid grid-cols-3">
                          <span class="text-gray-500">Téléphone</span>
                          <span class="col-span-2 font-medium text-gray-900">{{ detail.profile.phone }}</span>
                        </div>
                      }
                      <div class="grid grid-cols-3">
                        <span class="text-gray-500">Dernière Co.</span>
                        <span class="col-span-2 font-medium text-gray-900">{{ detail.profile.lastLoginAt | date:'dd/MM/yyyy HH:mm' }}</span>
                      </div>
                    </div>
                  </div>
                  
                  @if (detail.profile.accountType === 'PROFESSIONNEL') {
                    <div>
                      <h3 class="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Informations PRO</h3>
                      <div class="bg-gray-50 p-4 rounded-xl space-y-3 text-sm">
                        <div class="grid grid-cols-3">
                          <span class="text-gray-500">IFU</span>
                          <span class="col-span-2 font-medium text-gray-900">{{ detail.profile.ifu || 'Non renseigné' }}</span>
                        </div>
                        <div class="grid grid-cols-3">
                          <span class="text-gray-500">RCCM</span>
                          <span class="col-span-2 font-medium text-gray-900">{{ detail.profile.rccm || 'Non renseigné' }}</span>
                        </div>
                      </div>
                    </div>
                  }
                  
                  <div>
                    <h3 class="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Conformité RGPD</h3>
                    <div class="bg-gray-50 p-4 rounded-xl text-sm flex items-start gap-3">
                      <span class="material-icons text-emerald-500">check_circle</span>
                      <div>
                        <div class="font-bold text-gray-900">Consentement accordé</div>
                        <div class="text-gray-500 text-xs mt-1">Le {{ detail.profile.gdprConsentAt | date:'dd/MM/yyyy à HH:mm' }}</div>
                      </div>
                    </div>
                  </div>

                  @if (detail.profile.hasPendingPenalty) {
                    <div class="bg-amber-50 border border-amber-200 p-4 rounded-xl">
                      <div class="flex items-start gap-3">
                        <span class="material-icons text-amber-500">warning</span>
                        <div class="flex-1">
                          <div class="font-bold text-amber-900 text-sm">Pénalité d'annulation en cours</div>
                          <p class="text-amber-800 text-xs mt-1 mb-3">L'utilisateur a annulé tardivement et a une pénalité non réglée.</p>
                          <button (click)="liftPenalty(detail.profile.id)" class="px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold rounded-lg transition-colors">
                            Lever manuellement la pénalité
                          </button>
                        </div>
                      </div>
                    </div>
                  }

                  <!-- Actions Danger -->
                  <div class="pt-6 border-t border-gray-200">
                    <h3 class="text-xs font-bold text-red-500 uppercase tracking-wider mb-3">Zone Dangereuse</h3>
                    <div class="space-y-3">
                      @if (detail.profile.accountStatus === 'BLOCKED') {
                        <button (click)="unblockUser(detail.profile.id)" class="w-full px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm rounded-lg transition-colors flex justify-center items-center gap-2">
                          <span class="material-icons text-[18px]">lock_open</span> Débloquer le compte
                        </button>
                      } @else {
                        <button (click)="promptBlockUser(detail.profile.id)" class="w-full px-4 py-2.5 border border-red-200 text-red-600 hover:bg-red-50 font-bold text-sm rounded-lg transition-colors flex justify-center items-center gap-2">
                          <span class="material-icons text-[18px]">lock</span> Bloquer le compte
                        </button>
                      }
                      <button (click)="promptAnonymize(detail.profile.id)" class="w-full px-4 py-2.5 border border-gray-300 text-gray-700 hover:bg-gray-100 font-bold text-sm rounded-lg transition-colors flex justify-center items-center gap-2">
                        <span class="material-icons text-[18px]">delete_forever</span> Anonymiser (RGPD)
                      </button>
                    </div>
                  </div>

                </div>
              }

              <!-- Réservations -->
              @if (activeDetailTab() === 'reservations') {
                <div class="space-y-4">
                  @for (res of detail.reservations; track res.id) {
                    <div class="border border-gray-200 p-4 rounded-xl">
                      <div class="flex justify-between items-start mb-2">
                        <span class="font-bold text-gray-900">{{ res.reference }}</span>
                        <span class="text-xs font-bold px-2 py-0.5 rounded bg-gray-100">{{ res.status }}</span>
                      </div>
                      <div class="text-sm text-gray-500 mb-2">Le {{ res.date | date:'dd/MM/yyyy' }}</div>
                      <div class="text-sm font-medium text-gray-900">{{ res.amount | number:'1.0-0' }} XOF</div>
                    </div>
                  }
                  @if (detail.reservations.length === 0) {
                    <p class="text-center text-gray-500 py-8 text-sm">Aucune réservation trouvée</p>
                  }
                </div>
              }

              <!-- Factures -->
              @if (activeDetailTab() === 'factures') {
                <div class="space-y-4">
                  @for (inv of detail.invoices; track inv.id) {
                    <div class="border border-gray-200 p-4 rounded-xl flex justify-between items-center">
                      <div>
                        <div class="font-bold text-gray-900">{{ inv.reference }}</div>
                        <div class="text-xs text-gray-500">{{ inv.date | date:'dd/MM/yyyy' }}</div>
                      </div>
                      <div class="text-right">
                        <div class="font-bold text-gray-900">{{ inv.amount | number:'1.0-0' }} XOF</div>
                        <span class="text-xs font-bold px-2 py-0.5 rounded bg-gray-100">{{ inv.status }}</span>
                      </div>
                    </div>
                  }
                  @if (detail.invoices.length === 0) {
                    <p class="text-center text-gray-500 py-8 text-sm">Aucune facture trouvée</p>
                  }
                </div>
              }

              <!-- Audit -->
              @if (activeDetailTab() === 'audit') {
                <div class="relative pl-4 border-l-2 border-gray-200 space-y-6">
                  @for (log of detail.auditEntries; track log.date) {
                    <div class="relative">
                      <div class="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-amber-500 border-2 border-white ring-2 ring-gray-100"></div>
                      <div class="text-xs font-bold text-gray-400 mb-1">{{ log.date | date:'dd/MM/yyyy HH:mm:ss' }}</div>
                      <div class="font-bold text-gray-900 text-sm mb-1">{{ log.action }}</div>
                      <div class="text-sm text-gray-600">{{ log.details }}</div>
                      @if (log.ip) {
                        <div class="text-xs font-mono text-gray-400 mt-1">IP: {{ log.ip }}</div>
                      }
                    </div>
                  }
                </div>
              }

            </div>
          }
        </div>
      }
      
      <!-- MODALS -->

      <!-- Block User Modal -->
      @if (showBlockModal()) {
        <div class="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
          <div class="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in-95">
            <h3 class="text-xl font-bold font-display text-gray-900 mb-2">Bloquer l'utilisateur</h3>
            <p class="text-sm text-gray-500 mb-6">L'utilisateur ne pourra plus se connecter ni faire de réservation. Les réservations à venir seront maintenues sauf annulation manuelle.</p>
            
            <form [formGroup]="blockForm" (ngSubmit)="confirmBlock()">
              <div class="mb-4">
                <label class="block text-sm font-bold text-gray-700 mb-1.5">Motif du blocage</label>
                <textarea formControlName="reason" rows="3" class="w-full p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500" placeholder="Raison de la suspension..."></textarea>
              </div>
              <div class="mb-6 flex items-center gap-3">
                <input type="checkbox" formControlName="notify" id="notify-user" class="w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500">
                <label for="notify-user" class="text-sm text-gray-700">Notifier l'utilisateur par email</label>
              </div>
              
              <div class="flex gap-3 justify-end">
                <button type="button" (click)="showBlockModal.set(false)" class="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-lg transition-colors">Annuler</button>
                <button type="submit" [disabled]="blockForm.invalid || isProcessing()" class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50">
                  @if (isProcessing()) { <span class="material-icons animate-spin text-[18px]">refresh</span> }
                  Confirmer le blocage
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- Anonymize User Modal -->
      @if (showAnonymizeModal()) {
        <div class="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
          <div class="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in-95">
            <div class="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4">
              <span class="material-icons text-2xl">warning</span>
            </div>
            <h3 class="text-xl font-bold font-display text-gray-900 mb-2">Anonymiser le compte</h3>
            
            @if (anonymizeStep() === 1) {
              <p class="text-sm text-gray-600 mb-4">Cette action est <strong class="text-red-600">irréversible</strong>. En vertu du RGPD, toutes les données personnelles seront supprimées ou masquées.</p>
              
              <div class="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
                <h4 class="text-xs font-bold text-gray-700 uppercase mb-2">Impact de l'action :</h4>
                <ul class="text-sm text-gray-600 space-y-2">
                  <li class="flex items-start gap-2"><span class="material-icons text-[16px] text-red-500 mt-0.5">remove_circle</span> Nom, email et téléphone supprimés</li>
                  <li class="flex items-start gap-2"><span class="material-icons text-[16px] text-red-500 mt-0.5">remove_circle</span> L'utilisateur ne pourra plus se connecter</li>
                  <li class="flex items-start gap-2"><span class="material-icons text-[16px] text-emerald-500 mt-0.5">check_circle</span> Factures historiques conservées (oblig. légale)</li>
                  <li class="flex items-start gap-2"><span class="material-icons text-[16px] text-emerald-500 mt-0.5">check_circle</span> Stats globales maintenues</li>
                </ul>
              </div>

              <div class="flex gap-3 justify-end">
                <button (click)="showAnonymizeModal.set(false)" class="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-lg transition-colors">Annuler</button>
                <button (click)="anonymizeStep.set(2)" class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors">Continuer</button>
              </div>
            } @else {
              <p class="text-sm text-gray-600 mb-4">Pour confirmer l'anonymisation définitive, veuillez taper <strong>CONFIRMER</strong> ci-dessous.</p>
              
              <input type="text" [ngModel]="anonymizeConfirmText()" (ngModelChange)="anonymizeConfirmText.set($event)" placeholder="CONFIRMER" class="w-full p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 mb-6 uppercase text-center font-bold tracking-widest">
              
              <div class="flex gap-3 justify-end">
                <button (click)="showAnonymizeModal.set(false)" class="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-lg transition-colors">Annuler</button>
                <button (click)="confirmAnonymize()" [disabled]="anonymizeConfirmText() !== 'CONFIRMER' || isProcessing()" class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2">
                  @if (isProcessing()) { <span class="material-icons animate-spin text-[18px]">refresh</span> }
                  Anonymiser définitivement
                </button>
              </div>
            }
          </div>
        </div>
      }

    </div>
  `
})
export class AdminUsersPageComponent implements OnInit {
  adminService = inject(AdminService);
  fb = inject(FormBuilder);

  users = signal<AdminUserRow[]>([]);
  pagination = signal({ page: 1, total: 0, totalPages: 1 });
  isLoading = signal(false);
  
  searchTerm = signal('');
  statusFilter = signal('ALL');

  showPanel = signal<string | null>(null);
  userDetail = signal<UserDetailPanel | null>(null);
  isDetailLoading = signal(false);
  activeDetailTab = signal('profil');

  // Modals
  showBlockModal = signal(false);
  blockForm = this.fb.group({
    reason: ['', Validators.required],
    notify: [true]
  });
  
  showAnonymizeModal = signal(false);
  anonymizeStep = signal(1);
  anonymizeConfirmText = signal('');
  userActionId = signal<string | null>(null);
  
  isProcessing = signal(false);

  ngOnInit() {
    this.loadUsers(1);
  }

  loadUsers(page: number) {
    this.isLoading.set(true);
    this.adminService.getUsers({ search: this.searchTerm(), status: this.statusFilter() }, page).subscribe({
      next: (res) => {
        this.users.set(res.data);
        this.pagination.set({ page: res.page, total: res.total, totalPages: res.totalPages });
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  loadPage(page: number) {
    this.loadUsers(page);
  }

  onSearchChange(val: string) {
    this.searchTerm.set(val);
    this.loadUsers(1);
  }

  onStatusFilterChange(val: string) {
    this.statusFilter.set(val);
    this.loadUsers(1);
  }

  openDetailPanel(userId: string) {
    this.showPanel.set(userId);
    this.isDetailLoading.set(true);
    this.activeDetailTab.set('profil');
    this.adminService.getUserDetail(userId).subscribe({
      next: (res) => {
        this.userDetail.set(res);
        this.isDetailLoading.set(false);
      },
      error: () => this.isDetailLoading.set(false)
    });
  }

  closeDetailPanel() {
    this.showPanel.set(null);
    this.userDetail.set(null);
  }

  unblockUser(id: string) {
    if (confirm('Voulez-vous vraiment débloquer ce compte ?')) {
      this.adminService.unblockUser(id).subscribe(() => {
        this.loadUsers(this.pagination().page);
        if (this.showPanel() === id) {
          this.openDetailPanel(id);
        }
      });
    }
  }

  promptBlockUser(id: string) {
    this.userActionId.set(id);
    this.blockForm.reset({ notify: true });
    this.showBlockModal.set(true);
  }

  confirmBlock() {
    if (this.blockForm.invalid || !this.userActionId()) return;
    this.isProcessing.set(true);
    this.adminService.blockUser(this.userActionId()!, this.blockForm.value.reason!).subscribe(() => {
      this.isProcessing.set(false);
      this.showBlockModal.set(false);
      this.loadUsers(this.pagination().page);
      if (this.showPanel() === this.userActionId()) {
        this.openDetailPanel(this.userActionId()!);
      }
    });
  }

  liftPenalty(id: string) {
    if (confirm('Êtes-vous sûr de vouloir lever cette pénalité manuellement ?')) {
      this.adminService.liftPenalty(id).subscribe(() => {
        this.loadUsers(this.pagination().page);
        if (this.showPanel() === id) {
          this.openDetailPanel(id);
        }
      });
    }
  }

  promptAnonymize(id: string) {
    this.userActionId.set(id);
    this.anonymizeStep.set(1);
    this.anonymizeConfirmText.set('');
    this.showAnonymizeModal.set(true);
  }

  confirmAnonymize() {
    if (this.anonymizeConfirmText() !== 'CONFIRMER' || !this.userActionId()) return;
    this.isProcessing.set(true);
    this.adminService.anonymize(this.userActionId()!).subscribe(() => {
      this.isProcessing.set(false);
      this.showAnonymizeModal.set(false);
      this.closeDetailPanel();
      this.loadUsers(this.pagination().page);
    });
  }
}
