import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AdminSidebarComponent } from '../../../shared/components/admin-sidebar/admin-sidebar.component';
import { KpiCardComponent } from '../../../shared/components/kpi-card/kpi-card.component';
import { AdminService, DashboardStats, RecentRequest, SystemAlert, OccupationData } from '../../../core/services/admin.service';

@Component({
  selector: 'app-admin-dashboard-page',
  standalone: true,
  imports: [CommonModule, RouterModule, AdminSidebarComponent, KpiCardComponent],
  template: `
    <div class="min-h-screen bg-gray-50 flex">
      <!-- Sidebar -->
      <app-admin-sidebar></app-admin-sidebar>

      <!-- Main Content -->
      <main class="flex-1 ml-64 p-8 overflow-auto">
        <!-- Header -->
        <div class="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p class="text-sm font-medium text-amber-600 mb-1">{{ currentDate | date:'fullDate':'':'fr-FR' }}</p>
            <h2 class="text-3xl font-bold font-display text-gray-900 tracking-tight">Tableau de bord</h2>
            <p class="text-gray-500 mt-1">Bonjour, {{ adminName() }}</p>
          </div>
          <div class="flex items-center gap-3">
            <button class="p-2 bg-white border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors shadow-sm relative">
              <span class="material-icons">notifications</span>
              <span class="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
          </div>
        </div>

        @if (isLoading()) {
          <div class="animate-pulse space-y-6">
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div class="h-32 bg-gray-200 rounded-xl" *ngFor="let i of [1,2,3,4]"></div>
            </div>
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div class="h-96 bg-gray-200 rounded-xl"></div>
              <div class="h-96 bg-gray-200 rounded-xl"></div>
            </div>
            <div class="h-64 bg-gray-200 rounded-xl"></div>
          </div>
        } @else {
          <!-- KPI Cards -->
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <app-kpi-card
              label="Demandes en attente"
              [value]="stats()!.pendingRequests"
              [trend]="stats()!.newToday + ' nouvelles'"
              trendType="up"
              sublabel="aujourd'hui"
              icon="pending_actions"
              accentColor="amber"
            ></app-kpi-card>
            
            <app-kpi-card
              label="Confirmées ce mois"
              [value]="stats()!.confirmedThisMonth"
              trend="+12%"
              trendType="up"
              sublabel="vs mois précédent"
              icon="check_circle"
              accentColor="green"
            ></app-kpi-card>
            
            <app-kpi-card
              label="Paiements en attente"
              [value]="stats()!.pendingPayments"
              trend="Chèques à valider"
              trendType="neutral"
              sublabel="Action requise"
              icon="payments"
              accentColor="blue"
            ></app-kpi-card>
            
            <app-kpi-card
              label="Factures impayées"
              [value]="stats()!.unpaidCount"
              [trend]="'Dont ' + stats()!.blockedCount + ' bloqués'"
              trendType="down"
              sublabel="Comptes suspendus"
              icon="warning"
              accentColor="red"
            ></app-kpi-card>
          </div>

          <!-- Activité Récente & Alertes -->
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <!-- Demandes Récentes -->
            <div class="bg-white border border-gray-200 rounded-xl shadow-sm flex flex-col h-full">
              <div class="p-5 border-b border-gray-100 flex items-center justify-between">
                <h3 class="font-bold text-gray-900">Demandes récentes</h3>
                <a routerLink="/admin/demandes" class="text-sm font-medium text-amber-600 hover:text-amber-700 flex items-center gap-1">
                  Voir toutes <span class="material-icons text-[16px]">arrow_forward</span>
                </a>
              </div>
              <div class="flex-1 overflow-x-auto">
                <table class="w-full text-left text-sm whitespace-nowrap">
                  <thead>
                    <tr class="bg-gray-50/50 text-gray-500">
                      <th class="px-5 py-3 font-medium">Réf</th>
                      <th class="px-5 py-3 font-medium">Utilisateur</th>
                      <th class="px-5 py-3 font-medium">Salle</th>
                      <th class="px-5 py-3 font-medium">Statut</th>
                      <th class="px-5 py-3"></th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-gray-100">
                    @for (req of recentRequests(); track req.reference) {
                      <tr class="hover:bg-gray-50/50 transition-colors">
                        <td class="px-5 py-3 font-mono text-xs text-gray-500">{{ req.reference }}</td>
                        <td class="px-5 py-3 font-medium text-gray-900">{{ req.userName }}</td>
                        <td class="px-5 py-3 text-gray-600">{{ req.roomName }}</td>
                        <td class="px-5 py-3">
                          <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                                [ngClass]="{
                                  'bg-amber-100 text-amber-800': req.status === 'EN_ATTENTE',
                                  'bg-emerald-100 text-emerald-800': req.status === 'CONFIRMEE',
                                  'bg-red-100 text-red-800': req.status === 'REFUSEE'
                                }">
                            {{ req.status | titlecase }}
                          </span>
                        </td>
                        <td class="px-5 py-3 text-right">
                          <button class="text-gray-400 hover:text-amber-600 transition-colors">
                            <span class="material-icons text-[20px]">visibility</span>
                          </button>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Alertes Système -->
            <div class="bg-white border border-gray-200 rounded-xl shadow-sm flex flex-col h-full">
              <div class="p-5 border-b border-gray-100">
                <h3 class="font-bold text-gray-900">Alertes système</h3>
              </div>
              <div class="p-5 flex-1 space-y-4">
                @for (alert of systemAlerts(); track alert.message) {
                  <div class="flex items-start gap-3 p-3 rounded-lg border"
                       [ngClass]="{
                         'bg-amber-50 border-amber-100': alert.type === 'warning',
                         'bg-red-50 border-red-100': alert.type === 'error',
                         'bg-blue-50 border-blue-100': alert.type === 'info',
                         'bg-emerald-50 border-emerald-100': alert.type === 'success'
                       }">
                    
                    <svg *ngIf="alert.type === 'warning'" class="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                    <svg *ngIf="alert.type === 'error'" class="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                    <svg *ngIf="alert.type === 'info'" class="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    <svg *ngIf="alert.type === 'success'" class="w-5 h-5 text-emerald-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>

                    <div class="flex-1">
                      <p class="text-sm font-medium"
                         [ngClass]="{
                           'text-amber-800': alert.type === 'warning',
                           'text-red-800': alert.type === 'error',
                           'text-blue-800': alert.type === 'info',
                           'text-emerald-800': alert.type === 'success'
                         }">{{ alert.message }}</p>
                      @if (alert.link) {
                        <a [routerLink]="alert.link" class="text-xs font-medium mt-1 inline-block"
                           [ngClass]="{
                             'text-amber-600 hover:text-amber-700': alert.type === 'warning',
                             'text-red-600 hover:text-red-700': alert.type === 'error',
                             'text-blue-600 hover:text-blue-700': alert.type === 'info',
                             'text-emerald-600 hover:text-emerald-700': alert.type === 'success'
                           }">Voir les détails &rarr;</a>
                      }
                    </div>
                  </div>
                }
              </div>
            </div>
          </div>

          <!-- Graphique Occupation -->
          <div class="bg-white border border-gray-200 rounded-xl shadow-sm p-6 mb-8">
            <div class="flex items-center justify-between mb-6">
              <h3 class="font-bold text-gray-900">Taux d'occupation — 7 derniers jours</h3>
              <div class="flex items-center gap-4">
                <div class="flex items-center gap-2">
                  <div class="w-3 h-3 rounded-sm bg-[#1E2A3A]"></div>
                  <span class="text-xs font-medium text-gray-500">Petit Format</span>
                </div>
                <div class="flex items-center gap-2">
                  <div class="w-3 h-3 rounded-sm bg-amber-500"></div>
                  <span class="text-xs font-medium text-gray-500">Grand Format</span>
                </div>
              </div>
            </div>

            <div class="w-full h-64 relative">
              <svg viewBox="0 0 800 200" preserveAspectRatio="none" class="w-full h-full overflow-visible">
                <!-- Grille Y -->
                <line x1="40" y1="20" x2="800" y2="20" stroke="#f3f4f6" stroke-width="1" />
                <line x1="40" y1="70" x2="800" y2="70" stroke="#f3f4f6" stroke-width="1" />
                <line x1="40" y1="120" x2="800" y2="120" stroke="#f3f4f6" stroke-width="1" />
                <line x1="40" y1="170" x2="800" y2="170" stroke="#e5e7eb" stroke-width="2" />

                <!-- Textes Y -->
                <text x="30" y="25" text-anchor="end" fill="#9ca3af" font-size="12" font-family="sans-serif">100%</text>
                <text x="30" y="75" text-anchor="end" fill="#9ca3af" font-size="12" font-family="sans-serif">75%</text>
                <text x="30" y="125" text-anchor="end" fill="#9ca3af" font-size="12" font-family="sans-serif">50%</text>
                <text x="30" y="175" text-anchor="end" fill="#9ca3af" font-size="12" font-family="sans-serif">0%</text>

                <!-- Barres -->
                @for (data of occupationData(); track data.label; let i = $index) {
                  <!-- Groupe par jour -->
                  <g [attr.transform]="'translate(' + (80 + i * 105) + ', 0)'">
                    <!-- Petit Format (Bleu marine) -->
                    <rect
                      x="0"
                      [attr.y]="170 - (data.petitFormat * 1.5)"
                      width="20"
                      [attr.height]="data.petitFormat * 1.5"
                      fill="#1E2A3A"
                      rx="2"
                      class="hover:opacity-80 transition-opacity cursor-pointer"
                    >
                      <title>{{ data.label }} - Petit Format: {{ data.petitFormat }}%</title>
                    </rect>
                    
                    <!-- Grand Format (Ambre) -->
                    <rect
                      x="24"
                      [attr.y]="170 - (data.grandFormat * 1.5)"
                      width="20"
                      [attr.height]="data.grandFormat * 1.5"
                      fill="#f59e0b"
                      rx="2"
                      class="hover:opacity-80 transition-opacity cursor-pointer"
                    >
                      <title>{{ data.label }} - Grand Format: {{ data.grandFormat }}%</title>
                    </rect>

                    <!-- Label X -->
                    <text x="22" y="195" text-anchor="middle" fill="#6b7280" font-size="12" font-family="sans-serif" font-weight="500">{{ data.label }}</text>
                  </g>
                }
              </svg>
            </div>
          </div>
        }
      </main>
    </div>
  `
})
export class AdminDashboardPageComponent implements OnInit {
  adminService = inject(AdminService);

  adminName = signal('Admin Principal');
  currentDate = new Date();

  stats = signal<DashboardStats | null>(null);
  recentRequests = signal<RecentRequest[]>([]);
  systemAlerts = signal<SystemAlert[]>([]);
  occupationData = signal<OccupationData[]>([]);
  
  isLoading = signal(true);

  ngOnInit() {
    this.adminService.getDashboardData().subscribe({
      next: (data) => {
        this.stats.set(data.stats);
        this.recentRequests.set(data.recent);
        this.systemAlerts.set(data.alerts);
        this.occupationData.set(data.occupation);
        this.isLoading.set(false);
      },
      error: () => {
        console.error('Erreur chargement dashboard admin');
        this.isLoading.set(false);
      }
    });
  }
}
