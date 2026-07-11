import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AvailabilityService, AvailabilityResult, SearchParams } from '../../../core/services/availability.service';

@Component({
  selector: 'app-availability-page',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen bg-gray-50 flex flex-col">
      <!-- NAVBAR PUBLIC -->
      <header class="bg-white border-b border-gray-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center shadow-sm">
              <span class="material-icons text-white text-[16px]">meeting_room</span>
            </div>
            <a routerLink="/" class="text-xl font-bold font-display tracking-tight text-gray-900">WorkSpace Pro</a>
          </div>
          <div class="flex items-center gap-4">
            <a routerLink="/login" class="text-sm font-medium text-gray-600 hover:text-gray-900">Connexion</a>
            <a routerLink="/register" class="text-sm font-bold bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors">S'inscrire</a>
          </div>
        </div>
      </header>

      <main class="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        
        <!-- SEARCH PANEL -->
        <div class="bg-white shadow-xl rounded-2xl p-6 md:p-8 mb-8 border border-gray-100">
          <h1 class="text-2xl font-bold font-display text-gray-900 tracking-tight mb-6">Trouver une salle disponible</h1>
          
          <form [formGroup]="searchForm" (ngSubmit)="search()">
            <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
              
              <!-- Start Date -->
              <div>
                <label class="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5">Début</label>
                <div class="relative">
                  <input type="datetime-local" formControlName="startDate"
                         class="w-full pl-3 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500">
                </div>
              </div>

              <!-- End Date -->
              <div>
                <label class="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5">Fin</label>
                <div class="relative">
                  <input type="datetime-local" formControlName="endDate"
                         class="w-full pl-3 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500">
                </div>
              </div>

              <!-- Participants -->
              <div>
                <label class="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5">Participants</label>
                <div class="relative">
                  <span class="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-[18px]">group</span>
                  <input type="number" formControlName="participantCount" min="1"
                         class="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500">
                </div>
              </div>

              <!-- Category -->
              <div>
                <label class="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5">Type d'événement</label>
                <div class="relative">
                  <select formControlName="category"
                          class="w-full pl-3 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 bg-white">
                    <option value="">Peu importe</option>
                    <option value="Réunion">Réunion</option>
                    <option value="Conférence">Conférence</option>
                    <option value="Auditorium">Auditorium</option>
                  </select>
                </div>
              </div>

            </div>

            <div class="mt-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div class="flex-1">
                @if (duration() > 0) {
                  <p class="text-sm text-gray-500 font-medium mb-2">Durée calculée : {{ duration() }}h</p>
                }
                <!-- QUICK PRESETS -->
                <div class="flex gap-2 flex-wrap">
                  @for (preset of presets(); track preset.label) {
                    <button type="button" (click)="applyPreset(preset)" 
                            class="px-3 py-1.5 bg-gray-100 hover:bg-amber-100 text-gray-700 hover:text-amber-900 text-xs font-bold rounded-full transition-colors flex items-center gap-1 border border-gray-200 hover:border-amber-200">
                      <span class="material-icons text-[14px] text-amber-500">bolt</span>
                      {{ preset.label }}
                    </button>
                  }
                </div>
              </div>
              
              <button type="submit" 
                      [disabled]="searchForm.invalid || isLoading()"
                      class="px-8 py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50 flex-shrink-0">
                @if (isLoading()) {
                  <span class="material-icons animate-spin text-[20px]">refresh</span>
                  Recherche...
                } @else {
                  <span class="material-icons text-[20px]">search</span>
                  Rechercher
                }
              </button>
            </div>
          </form>
        </div>

        <!-- RESULTS -->
        @if (results(); as resList) {
          <div class="mb-6">
            <h2 class="text-xl font-bold text-gray-900 mb-4">{{ resList.length }} salle(s) pour le créneau recherché</h2>
            
            <div class="space-y-4">
              @for (result of resList; track result.room.id) {
                <div class="bg-white shadow rounded-2xl overflow-hidden border border-gray-100 transition-all hover:shadow-md">
                  <div class="grid lg:grid-cols-[300px_1fr] gap-0">
                    
                    <!-- Image -->
                    <div class="h-48 lg:h-full w-full bg-gray-200 relative">
                      <img [src]="result.room.primaryImageUrl" alt="{{ result.room.name }}" class="w-full h-full object-cover" referrerpolicy="no-referrer">
                      @if (result.isAvailable) {
                        <div class="absolute top-3 left-3 bg-emerald-500 text-white text-xs font-bold px-2.5 py-1 rounded-md shadow-sm flex items-center gap-1">
                          <span class="material-icons text-[14px]">check_circle</span> Disponible
                        </div>
                      } @else {
                        <div class="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-md shadow-sm flex items-center gap-1">
                          <span class="material-icons text-[14px]">cancel</span> Indisponible
                        </div>
                      }
                    </div>
                    
                    <!-- Content -->
                    <div class="p-5 md:p-6 flex flex-col justify-between">
                      <div>
                        <div class="flex justify-between items-start mb-2">
                          <h3 class="text-xl font-bold font-display text-gray-900">{{ result.room.name }}</h3>
                          <div class="text-right">
                            <div class="text-xl font-bold text-gray-900">{{ result.estimatedPrice | number:'1.0-0' }} <span class="text-sm font-normal text-gray-500">XOF TTC</span></div>
                            <div class="text-xs text-gray-500">Pour {{ duration() }}h</div>
                          </div>
                        </div>

                        <!-- Capacity Indicator -->
                        <div class="mb-4">
                          <span class="inline-flex items-center gap-1 text-sm text-gray-600 bg-gray-50 px-2 py-1 rounded border border-gray-200 font-medium">
                            <span class="material-icons text-[16px] text-gray-400">group</span>
                            {{ result.room.capacity }} places
                          </span>
                          
                          @if (result.capacitySufficient) {
                            <span class="inline-flex items-center gap-1 text-sm text-emerald-700 ml-2">
                              <span class="material-icons text-[16px]">check</span>
                              Adapté à {{ searchForm.value.participantCount }} participants
                            </span>
                          } @else {
                            <span class="inline-flex items-center gap-1 text-sm text-amber-600 ml-2">
                              <span class="material-icons text-[16px]">warning</span>
                              Capacité insuffisante
                            </span>
                          }
                        </div>

                        <!-- Equipment chips -->
                        <div class="flex flex-wrap gap-2 mb-6">
                          @for (eq of result.room.equipment; track eq.id) {
                            <span class="inline-flex items-center gap-1 text-xs font-medium text-gray-600 bg-white border border-gray-200 px-2.5 py-1 rounded-full">
                              <span class="material-icons text-[14px] text-gray-400">{{ eq.iconName }}</span>
                              {{ eq.name }}
                            </span>
                          }
                        </div>
                      </div>

                      <!-- Actions -->
                      <div class="pt-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <a [routerLink]="['/rooms', result.room.id]" class="text-sm font-bold text-gray-600 hover:text-gray-900 transition-colors w-full sm:w-auto text-center">
                          Voir les détails
                        </a>
                        
                        @if (result.isAvailable && result.capacitySufficient) {
                          <a [routerLink]="['/checkout']" 
                             [queryParams]="{roomId: result.room.id, start: searchForm.value.startDate, end: searchForm.value.endDate}"
                             class="bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold px-6 py-2.5 rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2 w-full sm:w-auto">
                            Réserver ce créneau <span class="material-icons text-[16px]">arrow_forward</span>
                          </a>
                        } @else if (result.isAvailable && !result.capacitySufficient) {
                          <span class="text-sm font-bold text-gray-400">Salle trop petite</span>
                        } @else {
                          <div class="relative w-full sm:w-auto">
                            <button (click)="toggleAlternatives(result.room.id)" 
                                    class="w-full sm:w-auto bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 text-sm font-bold px-4 py-2.5 rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2">
                              Voir d'autres créneaux <span class="material-icons text-[18px]">arrow_drop_down</span>
                            </button>
                            
                            @if (showAlternatives(result.room.id)) {
                              <div class="absolute bottom-full right-0 mb-2 w-full sm:w-72 bg-white rounded-xl shadow-xl border border-gray-200 p-2 z-10 animate-in fade-in slide-in-from-bottom-2">
                                <div class="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 px-2 pt-2">Créneaux proches</div>
                                @for (alt of result.alternativeSlots; track alt.startDate) {
                                  <a [routerLink]="['/checkout']"
                                     [queryParams]="{roomId: result.room.id, start: alt.startDate, end: alt.endDate}"
                                     class="block p-3 hover:bg-amber-50 rounded-lg transition-colors border border-transparent hover:border-amber-100 mb-1">
                                    <div class="text-sm font-bold text-gray-900">{{ alt.startDate | date:'dd/MM/yyyy' }}</div>
                                    <div class="text-xs text-gray-600">{{ alt.startDate | date:'HH:mm' }} → {{ alt.endDate | date:'HH:mm' }}</div>
                                  </a>
                                }
                                @if (result.alternativeSlots.length === 0) {
                                  <div class="p-3 text-sm text-gray-500 text-center">Aucun créneau proche trouvé</div>
                                }
                              </div>
                            }
                          </div>
                        }
                      </div>

                    </div>
                  </div>
                </div>
              }
              
              @if (resList.length === 0) {
                <div class="bg-white border border-gray-200 rounded-xl p-12 text-center">
                  <div class="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span class="material-icons text-gray-400 text-3xl">event_busy</span>
                  </div>
                  <h3 class="text-lg font-bold text-gray-900 mb-1">Aucune salle ne correspond</h3>
                  <p class="text-sm text-gray-500">Essayez de modifier vos critères de recherche.</p>
                </div>
              }
            </div>
          </div>
        }

        <!-- MINI CALENDAR -->
        <div class="bg-gray-50 rounded-2xl p-4 md:p-6 mt-6 border border-gray-200">
          <button (click)="toggleCalendar()" class="w-full flex items-center justify-between text-left">
            <div class="flex items-center gap-2">
              <span class="material-icons text-amber-500">calendar_month</span>
              <span class="font-bold text-gray-900">Voir le calendrier de disponibilité global</span>
            </div>
            <span class="material-icons text-gray-500 transition-transform duration-300" [ngClass]="{'rotate-180': showCalendar()}">expand_more</span>
          </button>
          
          @if (showCalendar()) {
            <div class="mt-6 border-t border-gray-200 pt-6 animate-in fade-in">
              <!-- Header tabs for calendar -->
              <div class="flex gap-4 mb-4 border-b border-gray-200">
                <button class="py-2 text-sm font-bold text-amber-600 border-b-2 border-amber-500">Petit Format (< 50 places)</button>
                <button class="py-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors border-b-2 border-transparent">Grand Format (> 50 places)</button>
              </div>
              
              <!-- Dummy calendar grid representation (SVG/HTML mix) -->
              <div class="overflow-x-auto">
                <div class="min-w-[800px]">
                  <!-- Header Days -->
                  <div class="grid grid-cols-[100px_repeat(7,1fr)] gap-1 mb-1">
                    <div></div>
                    <div class="text-center text-xs font-bold text-gray-500 uppercase py-2 bg-white rounded border border-gray-100">Lun</div>
                    <div class="text-center text-xs font-bold text-gray-500 uppercase py-2 bg-white rounded border border-gray-100">Mar</div>
                    <div class="text-center text-xs font-bold text-gray-500 uppercase py-2 bg-white rounded border border-gray-100">Mer</div>
                    <div class="text-center text-xs font-bold text-gray-500 uppercase py-2 bg-white rounded border border-gray-100">Jeu</div>
                    <div class="text-center text-xs font-bold text-gray-500 uppercase py-2 bg-white rounded border border-gray-100">Ven</div>
                    <div class="text-center text-xs font-bold text-gray-500 uppercase py-2 bg-white rounded border border-gray-100">Sam</div>
                    <div class="text-center text-xs font-bold text-gray-500 uppercase py-2 bg-white rounded border border-gray-100">Dim</div>
                  </div>
                  
                  <!-- Grid rows for hours -->
                  <div class="space-y-1">
                    @for (hour of [8, 10, 12, 14, 16]; track hour) {
                      <div class="grid grid-cols-[100px_repeat(7,1fr)] gap-1">
                        <div class="text-xs font-medium text-gray-400 flex items-center justify-end pr-3">{{ hour }}:00</div>
                        <!-- Generating cells, some reserved (red), some free (green) -->
                        @for (day of [1,2,3,4,5,6,7]; track day) {
                          <div class="h-8 rounded cursor-pointer transition-colors"
                               [ngClass]="(day === 3 && hour === 14) || (day === 5 && hour === 10) ? 'bg-red-100 hover:bg-red-200 border border-red-200' : 'bg-emerald-50 hover:bg-emerald-100 border border-emerald-200'"
                               title="{{ (day === 3 && hour === 14) || (day === 5 && hour === 10) ? 'Réservé' : 'Libre' }}">
                          </div>
                        }
                      </div>
                    }
                  </div>
                </div>
              </div>
              
              <!-- Legend -->
              <div class="flex items-center gap-4 mt-6 pt-4 border-t border-gray-100 text-xs text-gray-600">
                <div class="flex items-center gap-1.5"><div class="w-3 h-3 bg-emerald-100 border border-emerald-200 rounded-sm"></div> Libre</div>
                <div class="flex items-center gap-1.5"><div class="w-3 h-3 bg-red-100 border border-red-200 rounded-sm"></div> Réservé</div>
              </div>
            </div>
          }
        </div>

      </main>
    </div>
  `
})
export class AvailabilityPageComponent {
  router = inject(Router);
  fb = inject(FormBuilder);
  availabilityService = inject(AvailabilityService);

  searchForm = this.fb.group({
    startDate: ['', Validators.required],
    endDate: ['', Validators.required],
    participantCount: [1, [Validators.required, Validators.min(1)]],
    category: ['']
  });

  results = signal<AvailabilityResult[] | null>(null);
  isLoading = signal(false);
  showCalendar = signal(false);
  expandedResultId = signal<string | null>(null);

  presets = signal([
    { label: 'Matin', start: '08:00', end: '12:00' },
    { label: 'Après-midi', start: '13:00', end: '17:00' },
    { label: 'Journée', start: '08:00', end: '17:00' }
  ]);

  duration = computed(() => {
    const start = this.searchForm.value.startDate;
    const end = this.searchForm.value.endDate;
    if (!start || !end) return 0;
    const s = new Date(start).getTime();
    const e = new Date(end).getTime();
    if (isNaN(s) || isNaN(e) || e <= s) return 0;
    return Math.round((e - s) / (1000 * 60 * 60) * 10) / 10;
  });

  applyPreset(preset: { label: string, start: string, end: string }) {
    const today = new Date();
    const dateToUse = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
    
    let baseDate = dateToUse;
    const currentStart = this.searchForm.value.startDate;
    if (currentStart) {
      baseDate = currentStart.substring(0, 10);
    }
    
    this.searchForm.patchValue({
      startDate: baseDate + 'T' + preset.start,
      endDate: baseDate + 'T' + preset.end
    });
  }

  search() {
    if (this.searchForm.invalid) {
      this.searchForm.markAllAsTouched();
      return;
    }
    
    this.isLoading.set(true);
    const params: SearchParams = {
      startDate: this.searchForm.value.startDate!,
      endDate: this.searchForm.value.endDate!,
      participantCount: this.searchForm.value.participantCount!,
      category: this.searchForm.value.category || ''
    };
    
    this.availabilityService.check(params).subscribe(data => {
      this.results.set(data);
      this.expandedResultId.set(null); // reset dropdowns
      this.isLoading.set(false);
    });
  }

  toggleCalendar() {
    this.showCalendar.set(!this.showCalendar());
  }
  
  toggleAlternatives(roomId: string) {
    if (this.expandedResultId() === roomId) {
      this.expandedResultId.set(null);
    } else {
      this.expandedResultId.set(roomId);
    }
  }

  showAlternatives(roomId: string) {
    return this.expandedResultId() === roomId;
  }
}
