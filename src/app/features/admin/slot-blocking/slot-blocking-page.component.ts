import { Component, ChangeDetectionStrategy, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

export interface ManualBlock {
  id: string;
  roomId: string;
  startDate: string; // ISO
  endDate: string; // ISO
  reason: string;
  createdBy: string;
}

@Component({
  selector: 'app-slot-blocking-page',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div class="max-w-7xl mx-auto">
        
        <!-- HEADER -->
        <div class="md:flex md:items-center md:justify-between mb-8">
          <div class="flex-1 min-w-0">
            <h2 class="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
              Blocage Manuel de Créneaux
            </h2>
            <p class="mt-1 text-sm text-gray-500">
              Verrouillez des plages horaires pour maintenance, travaux ou événements internes.
            </p>
          </div>
          <div class="mt-4 flex md:mt-0 md:ml-4 gap-3">
            <button
              type="button"
              (click)="showForm.set(true)"
              class="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              <svg class="-ml-1 mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
              </svg>
              Nouveau Blocage
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <!-- LEFT COL: FORM (Conditionally shown or always shown alongside list) -->
          @if (showForm()) {
            <div class="lg:col-span-1">
              <div class="bg-white shadow sm:rounded-lg">
                <div class="px-4 py-5 sm:p-6">
                  <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4 flex items-center justify-between">
                    <span>Créer un blocage</span>
                    <button (click)="showForm.set(false)" class="text-gray-400 hover:text-gray-500">
                      <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </h3>
                  
                  <form [formGroup]="blockForm" (ngSubmit)="onSubmit()" class="space-y-4">
                    
                    <div>
                      <label for="roomId" class="block text-sm font-medium text-gray-700">Salle concernée</label>
                      <select id="roomId" formControlName="roomId" class="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm rounded-md">
                        <option value="">Sélectionner une salle...</option>
                        <option value="room1">Salle A (Standard)</option>
                        <option value="room2">Salle B (Premium)</option>
                        <option value="room3">Salle VIP</option>
                        <option value="ALL">Toutes les salles</option>
                      </select>
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                      <div>
                        <label for="startDate" class="block text-sm font-medium text-gray-700">Début</label>
                        <input type="datetime-local" id="startDate" formControlName="startDate" class="mt-1 shadow-sm focus:ring-red-500 focus:border-red-500 block w-full sm:text-sm border-gray-300 rounded-md">
                      </div>
                      <div>
                        <label for="endDate" class="block text-sm font-medium text-gray-700">Fin</label>
                        <input type="datetime-local" id="endDate" formControlName="endDate" class="mt-1 shadow-sm focus:ring-red-500 focus:border-red-500 block w-full sm:text-sm border-gray-300 rounded-md">
                      </div>
                    </div>

                    <div>
                      <label for="reason" class="block text-sm font-medium text-gray-700">Motif (visible en interne)</label>
                      <textarea id="reason" formControlName="reason" rows="3" class="mt-1 shadow-sm focus:ring-red-500 focus:border-red-500 block w-full sm:text-sm border border-gray-300 rounded-md" placeholder="Ex: Maintenance climatisation..."></textarea>
                    </div>

                    <div class="pt-4 flex justify-end gap-3 border-t border-gray-200">
                      <button type="button" (click)="showForm.set(false)" class="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500">
                        Annuler
                      </button>
                      <button type="submit" [disabled]="blockForm.invalid || isSubmitting()" class="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50">
                        @if (isSubmitting()) {
                          <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                          Enregistrement...
                        } @else {
                          Confirmer le blocage
                        }
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          }

          <!-- RIGHT COL: LIST & CALENDAR VIEW -->
          <div [class.lg:col-span-2]="showForm()" [class.lg:col-span-3]="!showForm()">
            <div class="bg-white shadow sm:rounded-lg overflow-hidden">
              <div class="px-4 py-5 sm:px-6 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                <h3 class="text-lg leading-6 font-medium text-gray-900">
                  Blocages Actifs & À Venir
                </h3>
                <!-- View Toggle (List/Calendar - visual only for now) -->
                <div class="flex bg-gray-200 p-1 rounded-md">
                  <button (click)="viewMode.set('list')" [class.bg-white]="viewMode() === 'list'" [class.shadow]="viewMode() === 'list'" class="px-3 py-1 rounded text-sm font-medium text-gray-700">Liste</button>
                  <button (click)="viewMode.set('calendar')" [class.bg-white]="viewMode() === 'calendar'" [class.shadow]="viewMode() === 'calendar'" class="px-3 py-1 rounded text-sm font-medium text-gray-700">Calendrier</button>
                </div>
              </div>
              
              @if (viewMode() === 'list') {
                <ul class="divide-y divide-gray-200 max-h-[600px] overflow-y-auto">
                  @for (block of blocks(); track block.id) {
                    <li class="p-4 hover:bg-gray-50 transition-colors group">
                      <div class="flex items-center justify-between">
                        <div class="flex items-center gap-4">
                          <div class="flex-shrink-0">
                            <span class="inline-flex items-center justify-center h-10 w-10 rounded-full bg-red-100">
                              <svg class="h-5 w-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                              </svg>
                            </span>
                          </div>
                          <div>
                            <p class="text-sm font-medium text-gray-900 flex items-center gap-2">
                              {{ getRoomName(block.roomId) }}
                              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                Bloqué
                              </span>
                            </p>
                            <p class="text-xs text-gray-500 mt-1">
                              Du {{ block.startDate | date:'dd/MM/yyyy HH:mm' }} au {{ block.endDate | date:'dd/MM/yyyy HH:mm' }}
                            </p>
                            <p class="text-sm text-gray-700 mt-1">
                              Motif : {{ block.reason }}
                            </p>
                          </div>
                        </div>
                        <div class="flex-shrink-0">
                          <button (click)="removeBlock(block.id)" class="text-sm text-red-600 hover:text-red-900 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                            Débloquer
                          </button>
                        </div>
                      </div>
                    </li>
                  }
                  @if (blocks().length === 0) {
                    <li class="p-8 text-center text-gray-500">
                      Aucun blocage actif.
                    </li>
                  }
                </ul>
              } @else {
                <!-- CALENDAR VIEW (CSS Grid) -->
                <div class="p-4 overflow-x-auto">
                  <div class="min-w-[800px]">
                    <!-- Header Row (Days) -->
                    <div class="grid grid-cols-8 gap-px bg-gray-200 border-l border-t border-gray-200">
                      <div class="bg-gray-50 py-2 px-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide">Salles</div>
                      @for (day of weekDays(); track day) {
                        <div class="bg-white py-2 px-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide">
                          {{ day | date:'EEE dd/MM' }}
                        </div>
                      }
                    </div>
                    
                    <!-- Room Rows -->
                    @for (room of rooms(); track room.id) {
                      <div class="grid grid-cols-8 gap-px bg-gray-200 border-l border-gray-200">
                        <!-- Room Name Col -->
                        <div class="bg-gray-50 py-4 px-3 text-sm font-medium text-gray-900 flex items-center">
                          {{ room.name }}
                        </div>
                        
                        <!-- Days Cols for Room -->
                        @for (day of weekDays(); track day) {
                          <div class="bg-white p-1 relative min-h-[80px]">
                            <!-- Check if block exists for this room and day -->
                            @for (block of getBlocksForRoomAndDay(room.id, day); track block.id) {
                              <div class="absolute inset-x-1 top-1 bottom-1 bg-red-100 border border-red-200 rounded p-1 overflow-hidden group cursor-pointer" title="{{ block.reason }}">
                                <div class="text-[10px] font-bold text-red-800 leading-tight">Bloqué</div>
                                <div class="text-[9px] text-red-600 leading-tight mt-0.5 truncate">{{ block.reason }}</div>
                                <!-- Remove btn overlay -->
                                <button (click)="removeBlock(block.id)" class="absolute top-0 right-0 p-1 text-red-500 hover:text-red-700 opacity-0 group-hover:opacity-100">
                                  <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                </button>
                              </div>
                            }
                          </div>
                        }
                      </div>
                    }
                    <div class="border-t border-gray-200"></div>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>

      </div>
    </div>
  `
})
export class SlotBlockingPageComponent {
  fb = inject(FormBuilder);
  
  showForm = signal(false);
  viewMode = signal<'list' | 'calendar'>('list');
  isSubmitting = signal(false);

  blockForm = this.fb.group({
    roomId: ['', Validators.required],
    startDate: ['', Validators.required],
    endDate: ['', Validators.required],
    reason: ['', Validators.required]
  });

  rooms = signal([
    { id: 'room1', name: 'Salle A' },
    { id: 'room2', name: 'Salle B' },
    { id: 'room3', name: 'Salle VIP' }
  ]);

  // Mock initial data
  blocks = signal<ManualBlock[]>([
    {
      id: 'blk-1',
      roomId: 'room1',
      startDate: new Date(new Date().setHours(8, 0, 0, 0)).toISOString(),
      endDate: new Date(new Date().setHours(12, 0, 0, 0)).toISOString(),
      reason: 'Maintenance projecteur',
      createdBy: 'admin'
    }
  ]);

  // Generate current week days for calendar view
  weekDays = computed(() => {
    const days = [];
    const curr = new Date();
    // Start from today
    for (let i = 0; i < 7; i++) {
      const d = new Date(curr);
      d.setDate(curr.getDate() + i);
      days.push(d);
    }
    return days;
  });

  getRoomName(roomId: string): string {
    if (roomId === 'ALL') return 'Toutes les salles';
    return this.rooms().find(r => r.id === roomId)?.name || roomId;
  }

  getBlocksForRoomAndDay(roomId: string, date: Date): ManualBlock[] {
    const dayStart = new Date(date.setHours(0,0,0,0)).getTime();
    const dayEnd = new Date(date.setHours(23,59,59,999)).getTime();
    
    return this.blocks().filter(b => {
      const isRoomMatch = b.roomId === roomId || b.roomId === 'ALL';
      const bStart = new Date(b.startDate).getTime();
      const bEnd = new Date(b.endDate).getTime();
      
      // Check if block overlaps with this day
      const overlapsDay = bStart <= dayEnd && bEnd >= dayStart;
      
      return isRoomMatch && overlapsDay;
    });
  }

  onSubmit() {
    if (this.blockForm.invalid) return;

    this.isSubmitting.set(true);
    const val = this.blockForm.value;
    
    // Simulate API call
    setTimeout(() => {
      const newBlock: ManualBlock = {
        id: 'blk-' + Date.now(),
        roomId: val.roomId!,
        startDate: new Date(val.startDate!).toISOString(),
        endDate: new Date(val.endDate!).toISOString(),
        reason: val.reason!,
        createdBy: 'current_admin'
      };

      this.blocks.update(blocks => [...blocks, newBlock]);
      this.isSubmitting.set(false);
      this.blockForm.reset({ roomId: '' });
      this.showForm.set(false);
    }, 800);
  }

  removeBlock(id: string) {
    if (confirm('Voulez-vous vraiment annuler ce blocage ? Les créneaux redeviendront disponibles.')) {
      this.blocks.update(blocks => blocks.filter(b => b.id !== id));
    }
  }
}
