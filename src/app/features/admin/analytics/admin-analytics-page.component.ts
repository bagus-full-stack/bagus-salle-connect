import { Component, ChangeDetectionStrategy, signal, computed, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnalyticsService, AnalyticsData } from './analytics.service';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-analytics-page',
  standalone: true,
  imports: [CommonModule, SkeletonComponent, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div class="max-w-7xl mx-auto">
        
        <!-- HEADER -->
        <div class="md:flex md:items-center md:justify-between mb-8">
          <div class="flex-1 min-w-0">
            <h2 class="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
              Tableau de bord Analytique
            </h2>
            <p class="mt-1 text-sm text-gray-500">
              Aperçu des performances financières et de l'occupation des salles.
            </p>
          </div>
          <div class="mt-4 flex md:mt-0 md:ml-4 gap-3">
            <select
              [ngModel]="selectedRange()"
              (ngModelChange)="onRangeChange($event)"
              class="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
            >
              <option value="month">30 derniers jours</option>
              <option value="3months">3 derniers mois</option>
              <option value="6months">6 derniers mois</option>
              <option value="year">12 derniers mois</option>
            </select>
            
            <button
              type="button"
              (click)="exportCsv()"
              [disabled]="isLoading() || !analyticsData()"
              class="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg class="-ml-1 mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Exporter (CSV)
            </button>
          </div>
        </div>

        @if (error()) {
          <div class="rounded-md bg-red-50 p-4 mb-8">
            <div class="flex">
              <div class="flex-shrink-0">
                <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
                </svg>
              </div>
              <div class="ml-3">
                <h3 class="text-sm font-medium text-red-800">{{ error() }}</h3>
                <div class="mt-4">
                  <button type="button" (click)="loadAnalytics()" class="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200">
                    Réessayer
                  </button>
                </div>
              </div>
            </div>
          </div>
        }

        @if (isLoading()) {
          <div class="grid grid-cols-1 gap-5 sm:grid-cols-3 mb-8">
            @for (i of [1,2,3]; track i) {
              <app-skeleton type="kpi-card"></app-skeleton>
            }
          </div>
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <app-skeleton type="kpi-card"></app-skeleton>
            <app-skeleton type="kpi-card"></app-skeleton>
          </div>
        } @else if (analyticsData(); as data) {
          <!-- KPI CARDS -->
          <div class="grid grid-cols-1 gap-5 sm:grid-cols-3 lg:grid-cols-5 mb-8">
            <!-- CA -->
            <div class="bg-white overflow-hidden shadow rounded-lg">
              <div class="p-5">
                <dt class="text-sm font-medium text-gray-500 truncate">Chiffre d'affaires</dt>
                <dd class="mt-1 text-2xl font-semibold text-gray-900">{{ data.revenue.total | number:'1.0-0' }} XOF</dd>
              </div>
            </div>
            <!-- Réservations Confirmées -->
            <div class="bg-white overflow-hidden shadow rounded-lg">
              <div class="p-5">
                <dt class="text-sm font-medium text-gray-500 truncate">Résas Confirmées</dt>
                <dd class="mt-1 text-2xl font-semibold text-gray-900">{{ data.reservations.byStatus.CONFIRMED }}</dd>
              </div>
            </div>
            <!-- Occupation -->
            <div class="bg-white overflow-hidden shadow rounded-lg">
              <div class="p-5">
                <dt class="text-sm font-medium text-gray-500 truncate">Occ. globale</dt>
                <dd class="mt-1 text-2xl font-semibold text-gray-900">{{ data.occupancy.overall }}%</dd>
              </div>
            </div>
            <!-- Annulations -->
            <div class="bg-white overflow-hidden shadow rounded-lg">
              <div class="p-5">
                <dt class="text-sm font-medium text-gray-500 truncate">Annulations totales</dt>
                <dd class="mt-1 text-2xl font-semibold text-gray-900">{{ data.reservations.cancellations.free + data.reservations.cancellations.late }}</dd>
              </div>
            </div>
            <!-- Pénalités -->
            <div class="bg-white overflow-hidden shadow rounded-lg">
              <div class="p-5">
                <dt class="text-sm font-medium text-gray-500 truncate">Pénalités perçues</dt>
                <dd class="mt-1 text-2xl font-semibold text-gray-900">{{ data.payments.penaltiesCollected | number:'1.0-0' }} XOF</dd>
              </div>
            </div>
          </div>

          <!-- CHARTS AREA -->
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <!-- BAR CHART (Revenue by Week) -->
            <div class="bg-white shadow rounded-lg p-6">
              <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">Revenus par période</h3>
              <div class="relative h-64 w-full flex items-end justify-between pt-4 pb-8">
                @for (item of data.revenue.byWeek; track item.label) {
                  <div class="relative flex flex-col items-center group flex-1 mx-1">
                    <div 
                      class="w-full bg-blue-500 hover:bg-blue-600 rounded-t-sm transition-all duration-300"
                      [style.height.%]="getBarHeight(item.value, maxRevenue(data.revenue.byWeek))"
                    ></div>
                    <div class="absolute bottom-full mb-2 hidden group-hover:block z-10">
                      <div class="bg-gray-900 text-white text-xs rounded py-1 px-2 whitespace-nowrap">
                        {{ item.value | number:'1.0-0' }} XOF
                      </div>
                    </div>
                    <div class="absolute top-full mt-2 text-xs font-medium text-gray-500 truncate w-full text-center">
                      {{ item.label }}
                    </div>
                  </div>
                }
              </div>
            </div>

            <!-- BAR CHART (Occupancy by Day) -->
            <div class="bg-white shadow rounded-lg p-6">
              <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">Occupation par date (%)</h3>
              <div class="relative h-64 w-full flex items-end justify-between pt-4 pb-8">
                @for (item of data.occupancy.byDay; track item.label) {
                  <div class="relative flex flex-col items-center group flex-1 mx-1">
                    <div 
                      class="w-full bg-amber-400 hover:bg-amber-500 rounded-t-sm transition-all duration-300"
                      [style.height.%]="item.value"
                    ></div>
                    <div class="absolute bottom-full mb-2 hidden group-hover:block z-10">
                      <div class="bg-gray-900 text-white text-xs rounded py-1 px-2 whitespace-nowrap">
                        {{ item.value }}%
                      </div>
                    </div>
                    <div class="absolute top-full mt-2 text-xs font-medium text-gray-500 truncate w-full text-center overflow-hidden" title="{{ item.label }}">
                      {{ item.label.substring(0,5) }}
                    </div>
                  </div>
                }
              </div>
            </div>
          </div>
        }
      </div>
    </div>
  `
})
export class AdminAnalyticsPageComponent implements OnInit {
  analyticsService = inject(AnalyticsService);
  selectedRange = signal<string>('month');
  analyticsData = signal<AnalyticsData | null>(null);
  isLoading = signal(true);
  error = signal<string | null>(null);
  
  ngOnInit() {
    this.loadAnalytics();
  }
  
  loadAnalytics() {
    this.isLoading.set(true);
    this.error.set(null);
    this.analyticsService.getAnalytics(this.selectedRange())
      .subscribe({
        next: (data) => {
          this.analyticsData.set(data);
          this.isLoading.set(false);
        },
        error: (err) => {
          this.error.set('Impossible de charger les analytics');
          this.isLoading.set(false);
        }
      });
  }
  
  onRangeChange(range: string) {
    this.selectedRange.set(range);
    this.loadAnalytics();
  }
  
  exportCsv() {
    this.analyticsService.exportCsv(this.selectedRange()).subscribe();
  }
  
  maxRevenue(data: {label: string, value: number}[]): number {
    if (!data || data.length === 0) return 1;
    return Math.max(...data.map(d => d.value)) || 1;
  }
  
  getBarHeight(val: number, max: number): number {
    if (max === 0) return 0;
    return Math.max((val / max) * 100, 2); // 2% minimum to show a tiny bar
  }
}
