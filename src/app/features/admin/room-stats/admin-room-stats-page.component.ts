import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-admin-room-stats-page',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <div class="min-h-screen bg-slate-50 p-6 md:p-8">
      <div class="max-w-7xl mx-auto space-y-8">
        
        <!-- HEADER -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-3">
              <button class="p-2 -ml-2 rounded-lg hover:bg-slate-200 text-slate-500 transition-colors">
                <mat-icon>arrow_back</mat-icon>
              </button>
              <h1 class="text-2xl font-bold text-slate-900 font-sans tracking-tight">Statistiques : Salle Diamant</h1>
            </div>
            <p class="text-slate-500 mt-1 ml-11">Vue d'ensemble des performances de la salle</p>
          </div>
          
          <div class="flex items-center gap-3 bg-white p-1 rounded-lg border border-slate-200 shadow-sm">
            <button 
              (click)="activeTab.set('INFO')"
              class="px-4 py-1.5 rounded-md text-sm font-medium transition-all"
              [class.bg-slate-100]="activeTab() === 'INFO'"
              [class.text-slate-900]="activeTab() === 'INFO'"
              [class.text-slate-500]="activeTab() !== 'INFO'"
              [class.hover:text-slate-700]="activeTab() !== 'INFO'">
              Informations
            </button>
            <button 
              (click)="activeTab.set('STATS')"
              class="px-4 py-1.5 rounded-md text-sm font-medium transition-all"
              [class.bg-slate-100]="activeTab() === 'STATS'"
              [class.text-slate-900]="activeTab() === 'STATS'"
              [class.text-slate-500]="activeTab() !== 'STATS'"
              [class.hover:text-slate-700]="activeTab() !== 'STATS'">
              Statistiques
            </button>
            <button 
              (click)="activeTab.set('PLANNING')"
              class="px-4 py-1.5 rounded-md text-sm font-medium transition-all"
              [class.bg-slate-100]="activeTab() === 'PLANNING'"
              [class.text-slate-900]="activeTab() === 'PLANNING'"
              [class.text-slate-500]="activeTab() !== 'PLANNING'"
              [class.hover:text-slate-700]="activeTab() !== 'PLANNING'">
              Planning Annuel
            </button>
          </div>
        </div>

        <!-- TABS CONTENT -->
        <div class="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 md:p-8 min-h-[600px]">
          
          @switch (activeTab()) {
            
            @case ('INFO') {
              <div class="space-y-8 animate-in fade-in duration-300">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <!-- Détails -->
                  <div class="space-y-6">
                    <h2 class="text-lg font-semibold text-slate-900 border-b border-slate-100 pb-2">Détails de la salle</h2>
                    
                    <dl class="space-y-4">
                      <div class="grid grid-cols-3">
                        <dt class="text-sm text-slate-500">Capacité</dt>
                        <dd class="text-sm font-medium text-slate-900 col-span-2">50 personnes</dd>
                      </div>
                      <div class="grid grid-cols-3">
                        <dt class="text-sm text-slate-500">Surface</dt>
                        <dd class="text-sm font-medium text-slate-900 col-span-2">75 m²</dd>
                      </div>
                      <div class="grid grid-cols-3">
                        <dt class="text-sm text-slate-500">Tarif 1/2 journée</dt>
                        <dd class="text-sm font-medium text-slate-900 col-span-2">45 000 XOF</dd>
                      </div>
                      <div class="grid grid-cols-3">
                        <dt class="text-sm text-slate-500">Tarif journée</dt>
                        <dd class="text-sm font-medium text-slate-900 col-span-2">80 000 XOF</dd>
                      </div>
                      <div class="grid grid-cols-3">
                        <dt class="text-sm text-slate-500">Équipements</dt>
                        <dd class="text-sm text-slate-900 col-span-2 flex flex-wrap gap-2">
                          <span class="inline-flex items-center gap-1 bg-slate-100 px-2 py-1 rounded text-xs"><mat-icon class="text-[16px] w-4 h-4">wifi</mat-icon> Wi-Fi</span>
                          <span class="inline-flex items-center gap-1 bg-slate-100 px-2 py-1 rounded text-xs"><mat-icon class="text-[16px] w-4 h-4">tv</mat-icon> Projecteur</span>
                          <span class="inline-flex items-center gap-1 bg-slate-100 px-2 py-1 rounded text-xs"><mat-icon class="text-[16px] w-4 h-4">ac_unit</mat-icon> Climatisation</span>
                        </dd>
                      </div>
                    </dl>
                  </div>
                  
                  <!-- Photo Placeholder -->
                  <div>
                    <h2 class="text-lg font-semibold text-slate-900 border-b border-slate-100 pb-2 mb-6">Aperçu</h2>
                    <div class="aspect-video bg-slate-100 rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400">
                      <mat-icon class="text-4xl mb-2 opacity-50">image</mat-icon>
                      <span class="text-sm font-medium">Aucune photo principale</span>
                    </div>
                  </div>
                </div>
              </div>
            }
            
            @case ('STATS') {
              <div class="space-y-8 animate-in fade-in duration-300">
                
                <!-- KPIs -->
                <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div class="p-5 bg-slate-50 rounded-xl border border-slate-100">
                    <p class="text-sm text-slate-500 font-medium mb-1">Taux d'occupation</p>
                    <div class="flex items-end gap-2">
                      <span class="text-3xl font-bold text-slate-900">72%</span>
                      <span class="text-sm font-medium text-emerald-600 mb-1 flex items-center"><mat-icon class="text-[16px] w-4 h-4">trending_up</mat-icon> +5%</span>
                    </div>
                  </div>
                  <div class="p-5 bg-slate-50 rounded-xl border border-slate-100">
                    <p class="text-sm text-slate-500 font-medium mb-1">Revenu généré</p>
                    <div class="flex items-end gap-2">
                      <span class="text-3xl font-bold text-slate-900 font-mono">1.2M</span>
                      <span class="text-sm text-slate-500 mb-1">XOF</span>
                    </div>
                  </div>
                  <div class="p-5 bg-slate-50 rounded-xl border border-slate-100">
                    <p class="text-sm text-slate-500 font-medium mb-1">Réservations</p>
                    <div class="flex items-end gap-2">
                      <span class="text-3xl font-bold text-slate-900">48</span>
                      <span class="text-sm text-slate-500 mb-1">ce mois</span>
                    </div>
                  </div>
                  <div class="p-5 bg-slate-50 rounded-xl border border-slate-100">
                    <p class="text-sm text-slate-500 font-medium mb-1">Note moyenne</p>
                    <div class="flex items-end gap-2">
                      <span class="text-3xl font-bold text-slate-900">4.8</span>
                      <span class="text-sm text-amber-500 mb-1 flex items-center"><mat-icon class="text-[16px] w-4 h-4">star</mat-icon></span>
                    </div>
                  </div>
                </div>

                <!-- CHARTS SIMULATION -->
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
                  <div class="space-y-4">
                    <h3 class="text-sm font-semibold text-slate-700 uppercase tracking-wider">Évolution des revenus</h3>
                    <div class="h-64 bg-slate-50 rounded-xl border border-slate-100 flex items-end justify-between p-4 gap-2">
                      <!-- Bar chart mockup -->
                      @for (bar of [40, 60, 45, 80, 95, 70, 50, 85, 100, 75, 60, 90]; track $index) {
                        <div class="w-full bg-amber-500/80 rounded-t-sm hover:bg-amber-500 transition-colors" [style.height.%]="bar"></div>
                      }
                    </div>
                  </div>
                  <div class="space-y-4">
                    <h3 class="text-sm font-semibold text-slate-700 uppercase tracking-wider">Répartition par type</h3>
                    <div class="h-64 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-center">
                      <!-- Pie chart mockup -->
                      <div class="w-48 h-48 rounded-full border-[16px] border-slate-200 border-t-amber-500 border-r-emerald-500 relative flex items-center justify-center transform -rotate-45">
                        <div class="transform rotate-45 text-center">
                          <span class="block text-2xl font-bold text-slate-900">48</span>
                          <span class="text-xs text-slate-500">Total</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            }
            
            @case ('PLANNING') {
              <div class="space-y-8 animate-in fade-in duration-300">
                <div class="flex items-center justify-between">
                  <h2 class="text-lg font-semibold text-slate-900">Heatmap d'occupation 2024</h2>
                  <div class="flex items-center gap-2 text-xs text-slate-500">
                    <span>Moins</span>
                    <div class="flex gap-1">
                      <div class="w-3 h-3 rounded-sm bg-slate-100"></div>
                      <div class="w-3 h-3 rounded-sm bg-emerald-200"></div>
                      <div class="w-3 h-3 rounded-sm bg-emerald-400"></div>
                      <div class="w-3 h-3 rounded-sm bg-emerald-600"></div>
                      <div class="w-3 h-3 rounded-sm bg-emerald-800"></div>
                    </div>
                    <span>Plus</span>
                  </div>
                </div>
                
                <!-- HEATMAP CALENDAR MOCKUP -->
                <div class="overflow-x-auto pb-4">
                  <div class="min-w-[800px] flex gap-2">
                    <!-- Days Labels (Mon, Wed, Fri) -->
                    <div class="flex flex-col gap-1 pt-6 text-[10px] text-slate-400 font-medium">
                      <div class="h-3">Lun</div>
                      <div class="h-3"></div>
                      <div class="h-3">Mer</div>
                      <div class="h-3"></div>
                      <div class="h-3">Ven</div>
                      <div class="h-3"></div>
                      <div class="h-3"></div>
                    </div>
                    
                    <!-- Calendar Grid -->
                    <div class="flex gap-1">
                      @for (col of [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52]; track col) {
                        <div class="flex flex-col gap-1">
                          @if (col % 4 === 1) {
                            <div class="text-[10px] text-slate-400 font-medium h-5">Mois</div>
                          } @else {
                            <div class="h-5"></div>
                          }
                          @for (day of [1,2,3,4,5,6,7]; track day) {
                            <div 
                              class="w-3 h-3 rounded-sm cursor-pointer transition-colors"
                              [ngClass]="getHeatmapColor(col, day)"
                              title="Détails du jour">
                            </div>
                          }
                        </div>
                      }
                    </div>
                  </div>
                </div>
                
                <div class="mt-8 border-t border-slate-100 pt-8">
                  <h3 class="text-sm font-semibold text-slate-700 uppercase tracking-wider mb-4">Prochaines réservations</h3>
                  <div class="overflow-x-auto">
                    <table class="w-full text-left border-collapse">
                      <thead>
                        <tr class="border-b border-slate-200">
                          <th class="pb-3 text-sm font-medium text-slate-500">Date</th>
                          <th class="pb-3 text-sm font-medium text-slate-500">Client</th>
                          <th class="pb-3 text-sm font-medium text-slate-500">Créneau</th>
                          <th class="pb-3 text-sm font-medium text-slate-500">Statut</th>
                        </tr>
                      </thead>
                      <tbody class="divide-y divide-slate-100">
                        <tr>
                          <td class="py-3 text-sm text-slate-900 font-medium">15 Avril 2024</td>
                          <td class="py-3 text-sm text-slate-600">Entreprise Alpha</td>
                          <td class="py-3 text-sm text-slate-600">Journée (08:00 - 18:00)</td>
                          <td class="py-3">
                            <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-100 text-emerald-800">Confirmé</span>
                          </td>
                        </tr>
                        <tr>
                          <td class="py-3 text-sm text-slate-900 font-medium">18 Avril 2024</td>
                          <td class="py-3 text-sm text-slate-600">Association Beta</td>
                          <td class="py-3 text-sm text-slate-600">Matin (08:00 - 13:00)</td>
                          <td class="py-3">
                            <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-800">En attente</span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            }
          }
          
        </div>
      </div>
    </div>
  `
})
export class AdminRoomStatsPageComponent {
  activeTab = signal<'INFO' | 'STATS' | 'PLANNING'>('INFO');

  // Pseudo-random generation for the heatmap
  getHeatmapColor(col: number, day: number): string {
    const seed = (col * 17 + day * 31) % 100;
    if (seed < 40) return 'bg-slate-100 hover:bg-slate-200';
    if (seed < 60) return 'bg-emerald-200 hover:bg-emerald-300';
    if (seed < 80) return 'bg-emerald-400 hover:bg-emerald-500';
    if (seed < 95) return 'bg-emerald-600 hover:bg-emerald-700';
    return 'bg-emerald-800 hover:bg-emerald-900';
  }
}
