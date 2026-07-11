import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminSidebarComponent } from '../../../shared/components/admin-sidebar/admin-sidebar.component';
import { RoomService, RoomDetail, Equipment, RoomImage } from '../../../core/services/room.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-admin-rooms-page',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, AdminSidebarComponent],
  template: `
    <div class="min-h-screen bg-gray-50 flex">
      <!-- Sidebar -->
      <app-admin-sidebar></app-admin-sidebar>

      <!-- Main Content -->
      <main class="flex-1 ml-64 p-8 overflow-auto">
        <!-- Header -->
        <div class="mb-6 flex items-center justify-between">
          <div>
            <h2 class="text-3xl font-bold font-display text-gray-900 tracking-tight">Gestion des salles</h2>
            <p class="text-gray-500 mt-1">Configurez les espaces et leurs équipements</p>
          </div>
          <button 
            (click)="openEditModal()"
            class="px-4 py-2 bg-amber-500 text-white font-bold rounded-lg hover:bg-amber-600 transition-colors shadow-sm flex items-center gap-2">
            <span class="material-icons text-[20px]">add</span>
            Ajouter une salle
          </button>
        </div>

        @if (isLoading()) {
          <div class="flex justify-center p-12">
            <span class="material-icons animate-spin text-amber-500 text-4xl">refresh</span>
          </div>
        } @else {
          <!-- CARDS SALLES -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            @for (room of rooms(); track room.id) {
              <div class="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow">
                
                <!-- Image principale -->
                <div class="aspect-video relative overflow-hidden bg-gray-100 group">
                  <img [src]="getPrimaryImage(room.images)" alt="Photo principale" class="w-full h-full object-cover">
                  <div class="absolute top-3 right-3 flex gap-2">
                    @if (room.isAvailable) {
                      <span class="px-2.5 py-1 bg-emerald-100/90 backdrop-blur-sm text-emerald-800 text-xs font-bold rounded shadow-sm flex items-center gap-1">
                        <span class="material-icons text-[14px]">check_circle</span> Active
                      </span>
                    } @else {
                      <span class="px-2.5 py-1 bg-red-100/90 backdrop-blur-sm text-red-800 text-xs font-bold rounded shadow-sm flex items-center gap-1">
                        <span class="material-icons text-[14px]">remove_circle</span> Inactive
                      </span>
                    }
                  </div>
                </div>

                <!-- GALLERY ROW -->
                <div class="flex items-center gap-2 p-3 overflow-x-auto bg-gray-50/50 border-b border-gray-100 min-h-[80px]">
                  @for (img of getGalleryImages(room.images); track img.id; let i = $index) {
                    @if (i < 3) {
                      <img [src]="img.url" class="w-20 h-14 object-cover rounded cursor-pointer hover:opacity-80 transition-opacity ring-1 ring-gray-200">
                    } @else if (i === 3) {
                      <div class="w-20 h-14 bg-gray-200 rounded flex items-center justify-center cursor-pointer hover:bg-gray-300 transition-colors ring-1 ring-gray-300">
                        <span class="text-xs font-bold text-gray-600">+ {{ getGalleryImages(room.images).length - 3 }}</span>
                      </div>
                    }
                  }
                  @if (getGalleryImages(room.images).length === 0) {
                    <p class="text-xs text-gray-500 py-2 w-full text-center">Aucune photo supplémentaire</p>
                  }
                  <button class="ml-auto text-xs font-medium text-amber-600 hover:text-amber-700 underline decoration-amber-600/30 underline-offset-2 whitespace-nowrap pl-2">
                    Gérer les photos
                  </button>
                </div>

                <!-- BODY -->
                <div class="p-5 flex-1 flex flex-col">
                  <div class="flex justify-between items-start mb-2">
                    <h3 class="text-xl font-bold text-gray-900">{{ room.name }}</h3>
                    <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600">
                      {{ room.category }}
                    </span>
                  </div>
                  
                  <div class="space-y-2 mb-4 flex-1">
                    <p class="text-sm font-medium text-gray-700">
                      Horaire : {{ room.hourlyPrice | number:'1.0-0' }} XOF <span class="text-gray-300 mx-1">|</span> Journée : {{ room.fullDayPrice | number:'1.0-0' }} XOF
                    </p>
                    <p class="text-sm text-gray-600 flex items-center gap-1.5">
                      <span class="material-icons text-[16px] text-gray-400">group</span>
                      Capacité max : <span class="font-bold text-gray-900">{{ room.capacity }} personnes</span>
                    </p>
                    <p class="text-sm text-gray-600 flex items-center gap-1.5">
                      <span class="material-icons text-[16px] text-gray-400">phone</span>
                      {{ room.contactPhone }}
                    </p>
                  </div>

                  <!-- Equipment Chips -->
                  <div class="flex flex-wrap gap-1.5 mb-5">
                    @for (eq of room.equipment.slice(0, 5); track eq.id) {
                      <span class="inline-flex items-center gap-1 px-2 py-1 rounded bg-gray-100 text-gray-700 text-[11px] font-medium border border-gray-200">
                        <span class="material-icons text-[12px] text-gray-500">{{ eq.iconName }}</span>
                        {{ eq.name }}
                      </span>
                    }
                    @if (room.equipment.length > 5) {
                      <span class="inline-flex items-center px-2 py-1 rounded bg-gray-50 text-gray-500 text-[11px] font-medium border border-gray-200">
                        + {{ room.equipment.length - 5 }} autres
                      </span>
                    }
                  </div>

                  <!-- ACTIONS -->
                  <div class="flex items-center justify-between pt-4 border-t border-gray-100">
                    <button 
                      (click)="openEditModal(room)"
                      class="px-3 py-1.5 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded text-sm font-bold transition-colors flex items-center gap-1.5">
                      <span class="material-icons text-[16px]">edit</span> Modifier
                    </button>

                    @if (room.isAvailable) {
                      <button 
                        (click)="deactivate(room.id)"
                        class="text-sm font-bold text-red-500 hover:text-red-700 flex items-center gap-1 transition-colors">
                        <span class="material-icons text-[16px]">block</span> Désactiver
                      </button>
                    } @else {
                      <button 
                        (click)="activate(room.id)"
                        class="text-sm font-bold text-emerald-500 hover:text-emerald-700 flex items-center gap-1 transition-colors">
                        <span class="material-icons text-[16px]">check_circle</span> Réactiver
                      </button>
                    }
                  </div>
                </div>
              </div>
            }
          </div>

          <!-- SECTION ÉQUIPEMENTS -->
          <div class="mt-8 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div class="p-5 border-b border-gray-100 flex items-center justify-between">
              <h3 class="font-bold text-gray-900">Équipements disponibles</h3>
              <button 
                (click)="showAddEquipment.set(true)"
                *ngIf="!showAddEquipment()"
                class="text-sm font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1">
                <span class="material-icons text-[18px]">add_circle</span> Ajouter
              </button>
            </div>

            <!-- Add Form -->
            @if (showAddEquipment()) {
              <div class="p-4 bg-amber-50 border-b border-amber-100">
                <form [formGroup]="equipmentForm" (ngSubmit)="saveEquipment()" class="flex flex-wrap items-end gap-4">
                  <div class="flex-1 min-w-[200px]">
                    <label class="block text-xs font-bold text-gray-700 mb-1">Nom de l'équipement</label>
                    <input type="text" formControlName="name" class="w-full px-3 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-amber-500 focus:border-amber-500">
                  </div>
                  <div class="w-48">
                    <label class="block text-xs font-bold text-gray-700 mb-1">Icône (Material)</label>
                    <div class="relative">
                      <div class="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-gray-500">
                        <span class="material-icons text-[16px]">{{ equipmentForm.value.iconName || 'help_outline' }}</span>
                      </div>
                      <select formControlName="iconName" class="w-full pl-9 pr-3 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-amber-500 focus:border-amber-500 appearance-none">
                        <option value="wifi">Wifi</option>
                        <option value="videocam">Projecteur</option>
                        <option value="ac_unit">Climatisation</option>
                        <option value="tv">Écran TV</option>
                        <option value="speaker">Sonorisation</option>
                        <option value="edit">Tableau interactif</option>
                        <option value="coffee">Machine à café</option>
                        <option value="translate">Traduction</option>
                        <option value="event_seat">Sièges</option>
                        <option value="mic">Microphone</option>
                        <option value="print">Imprimante</option>
                        <option value="local_parking">Parking</option>
                      </select>
                    </div>
                  </div>
                  <div class="flex items-center gap-2">
                    <button type="button" (click)="showAddEquipment.set(false)" class="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 font-medium">Annuler</button>
                    <button type="submit" [disabled]="equipmentForm.invalid || isSubmittingEq()" class="px-3 py-1.5 bg-gray-900 text-white rounded text-sm font-bold hover:bg-gray-800 disabled:opacity-50 flex items-center gap-2">
                      @if (isSubmittingEq()) { <span class="material-icons animate-spin text-[16px]">refresh</span> }
                      Ajouter
                    </button>
                  </div>
                </form>
              </div>
            }

            <table class="w-full text-sm text-left">
              <thead class="bg-gray-50 text-gray-500 font-medium">
                <tr>
                  <th class="px-5 py-3">Équipement</th>
                  <th class="px-5 py-3">Icône</th>
                  <th class="px-5 py-3">Utilisé dans</th>
                  <th class="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                @for (eq of allEquipment(); track eq.id) {
                  <tr class="hover:bg-gray-50">
                    <td class="px-5 py-3 font-medium text-gray-900">{{ eq.name }}</td>
                    <td class="px-5 py-3 text-gray-500">
                      <span class="material-icons text-[18px]">{{ eq.iconName }}</span>
                      <span class="text-xs ml-1 font-mono">{{ eq.iconName }}</span>
                    </td>
                    <td class="px-5 py-3">
                      <span class="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 text-xs font-bold">
                        {{ countEquipmentUsage(eq.id) }} salles
                      </span>
                    </td>
                    <td class="px-5 py-3 text-right">
                      <button class="p-1.5 text-gray-400 hover:text-red-600 rounded hover:bg-red-50 transition-colors" title="Supprimer">
                        <span class="material-icons text-[18px]">delete</span>
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </main>

      <!-- MODAL SALLE -->
      @if (showRoomModal()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" (click)="closeModal()"></div>
          
          <div class="relative bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
            
            <div class="p-5 border-b border-gray-100 flex items-center justify-between shrink-0">
              <h3 class="text-xl font-bold text-gray-900">
                {{ editingRoom() ? 'Modifier la salle' : 'Ajouter une salle' }}
              </h3>
              <button (click)="closeModal()" class="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                <span class="material-icons">close</span>
              </button>
            </div>
            
            <div class="p-6 overflow-y-auto flex-1 bg-gray-50/50">
              <form [formGroup]="roomForm" class="space-y-8">
                
                <!-- Infos générales -->
                <div class="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                  <h4 class="font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <span class="material-icons text-gray-400">info</span> Informations générales
                  </h4>
                  
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div class="md:col-span-2">
                      <label class="block text-sm font-medium text-gray-700 mb-1">Nom de la salle</label>
                      <input type="text" formControlName="name" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm">
                    </div>
                    
                    <div class="md:col-span-2">
                      <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
                      <textarea formControlName="description" rows="3" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm resize-none"></textarea>
                    </div>

                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-1">Catégorie</label>
                      <select formControlName="category" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm bg-white">
                        <option value="Réunion">Réunion</option>
                        <option value="Conférence">Conférence</option>
                        <option value="Formation">Formation</option>
                        <option value="Auditorium">Auditorium</option>
                      </select>
                    </div>

                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-1">Capacité maximale</label>
                      <div class="relative">
                        <input type="number" formControlName="capacity" class="w-full pl-4 pr-12 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm">
                        <div class="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gray-500 text-sm">pers.</div>
                      </div>
                    </div>

                    <div class="md:col-span-2">
                      <label class="block text-sm font-medium text-gray-700 mb-1">Téléphone de contact</label>
                      <div class="relative">
                        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <span class="material-icons text-gray-400 text-[18px]">phone</span>
                        </div>
                        <input type="text" formControlName="contactPhone" class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm">
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Tarification -->
                <div class="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                  <h4 class="font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <span class="material-icons text-gray-400">payments</span> Tarification
                  </h4>
                  
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-1">Taux Horaire</label>
                      <div class="relative">
                        <input type="number" formControlName="hourlyPrice" class="w-full pl-4 pr-12 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm">
                        <div class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-500 text-xs font-bold">XOF</div>
                      </div>
                    </div>
                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-1">Demi-journée</label>
                      <div class="relative">
                        <input type="number" formControlName="halfDayPrice" class="w-full pl-4 pr-12 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm">
                        <div class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-500 text-xs font-bold">XOF</div>
                      </div>
                    </div>
                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-1">Journée entière</label>
                      <div class="relative">
                        <input type="number" formControlName="fullDayPrice" class="w-full pl-4 pr-12 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm">
                        <div class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-500 text-xs font-bold">XOF</div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Équipements -->
                <div class="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                  <h4 class="font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <span class="material-icons text-gray-400">dns</span> Équipements inclus
                  </h4>
                  
                  <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    @for (eq of allEquipment(); track eq.id) {
                      <label class="flex items-center gap-2 p-2.5 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                             [class.border-amber-500]="isEquipmentSelected(eq.id)"
                             [class.bg-amber-50]="isEquipmentSelected(eq.id)">
                        <input type="checkbox" [checked]="isEquipmentSelected(eq.id)" (change)="toggleEquipment(eq.id)" class="w-4 h-4 text-amber-600 border-gray-300 rounded focus:ring-amber-500">
                        <span class="material-icons text-gray-400 text-[18px]" [class.text-amber-600]="isEquipmentSelected(eq.id)">{{ eq.iconName }}</span>
                        <span class="text-sm font-medium text-gray-700" [class.text-amber-900]="isEquipmentSelected(eq.id)">{{ eq.name }}</span>
                      </label>
                    }
                  </div>
                </div>

              </form>
            </div>
            
            <div class="p-5 border-t border-gray-100 flex justify-end gap-3 shrink-0 bg-white rounded-b-2xl">
              <button (click)="closeModal()" class="px-5 py-2.5 text-sm font-bold text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                Annuler
              </button>
              <button 
                (click)="saveRoom()" 
                [disabled]="roomForm.invalid || isSubmittingRoom()"
                class="px-5 py-2.5 text-sm font-bold bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors disabled:opacity-50 shadow-sm flex items-center gap-2">
                @if (isSubmittingRoom()) { <span class="material-icons animate-spin text-[18px]">refresh</span> }
                Enregistrer la salle
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class AdminRoomsPageComponent implements OnInit {
  roomService = inject(RoomService);
  toastService = inject(ToastService);
  fb = inject(FormBuilder);

  isLoading = signal(true);
  rooms = signal<RoomDetail[]>([]);
  allEquipment = signal<Equipment[]>([]);

  // Equipment Form
  showAddEquipment = signal(false);
  isSubmittingEq = signal(false);
  equipmentForm = this.fb.group({
    name: ['', Validators.required],
    iconName: ['wifi', Validators.required]
  });

  // Room Modal
  showRoomModal = signal(false);
  editingRoom = signal<RoomDetail | null>(null);
  isSubmittingRoom = signal(false);
  
  roomForm = this.fb.group({
    name: ['', Validators.required],
    description: ['', [Validators.required, Validators.minLength(20)]],
    category: ['Réunion'],
    capacity: [0, [Validators.required, Validators.min(1)]],
    contactPhone: ['', Validators.required],
    hourlyPrice: [0, [Validators.required, Validators.min(0)]],
    halfDayPrice: [0, Validators.min(0)],
    fullDayPrice: [0, Validators.min(0)],
    equipmentIds: [[] as string[]]
  });

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.isLoading.set(true);
    Promise.all([
      new Promise<void>(resolve => {
        this.roomService.getAdminRooms().subscribe({
          next: (data) => { this.rooms.set(data); resolve(); },
          error: () => resolve()
        });
      }),
      new Promise<void>(resolve => {
        this.roomService.getAllEquipment().subscribe({
          next: (data) => { this.allEquipment.set(data); resolve(); },
          error: () => resolve()
        });
      })
    ]).then(() => {
      this.isLoading.set(false);
    });
  }

  getPrimaryImage(images: RoomImage[]): string {
    const primary = images.find(img => img.isPrimary);
    return primary ? primary.url : (images.length > 0 ? images[0].url : 'https://placehold.co/800x400/e2e8f0/64748b?text=Aucune+photo');
  }

  getGalleryImages(images: RoomImage[]): RoomImage[] {
    return images.filter(img => !img.isPrimary);
  }

  countEquipmentUsage(eqId: string): number {
    return this.rooms().filter(r => r.equipment.some(e => e.id === eqId)).length;
  }

  // Equipment Actions
  saveEquipment() {
    if (this.equipmentForm.invalid) return;
    this.isSubmittingEq.set(true);
    this.roomService.addEquipment(this.equipmentForm.value).subscribe({
      next: (newEq) => {
        this.allEquipment.update(list => [...list, newEq]);
        this.toastService.success('Succès', 'Équipement ajouté');
        this.equipmentForm.reset({ iconName: 'wifi' });
        this.showAddEquipment.set(false);
        this.isSubmittingEq.set(false);
      },
      error: () => {
        this.toastService.error('Erreur', "Impossible d'ajouter l'équipement");
        this.isSubmittingEq.set(false);
      }
    });
  }

  // Room Actions
  deactivate(id: string) {
    if (!confirm('Voulez-vous vraiment désactiver cette salle ? Elle ne sera plus réservable.')) return;
    this.roomService.deactivate(id).subscribe({
      next: () => {
        this.toastService.success('Succès', 'Salle désactivée');
        this.rooms.update(list => list.map(r => r.id === id ? { ...r, isAvailable: false } : r));
      }
    });
  }

  activate(id: string) {
    if (!confirm('Voulez-vous réactiver cette salle ?')) return;
    this.roomService.activate(id).subscribe({
      next: () => {
        this.toastService.success('Succès', 'Salle réactivée');
        this.rooms.update(list => list.map(r => r.id === id ? { ...r, isAvailable: true } : r));
      }
    });
  }

  // Modal Room
  openEditModal(room?: RoomDetail) {
    if (room) {
      this.editingRoom.set(room);
      this.roomForm.patchValue({
        name: room.name,
        description: room.description,
        category: room.category,
        capacity: room.capacity,
        contactPhone: room.contactPhone,
        hourlyPrice: room.hourlyPrice,
        halfDayPrice: room.halfDayPrice,
        fullDayPrice: room.fullDayPrice,
        equipmentIds: room.equipment.map(e => e.id)
      });
    } else {
      this.editingRoom.set(null);
      this.roomForm.reset({ category: 'Réunion', equipmentIds: [] });
    }
    this.showRoomModal.set(true);
  }

  closeModal() {
    this.showRoomModal.set(false);
    this.editingRoom.set(null);
  }

  isEquipmentSelected(id: string): boolean {
    const ids = this.roomForm.get('equipmentIds')?.value || [];
    return ids.includes(id);
  }

  toggleEquipment(id: string) {
    const ids = [...(this.roomForm.get('equipmentIds')?.value || [])];
    const index = ids.indexOf(id);
    if (index >= 0) {
      ids.splice(index, 1);
    } else {
      ids.push(id);
    }
    this.roomForm.patchValue({ equipmentIds: ids });
    this.roomForm.markAsDirty();
  }

  saveRoom() {
    if (this.roomForm.invalid) return;
    
    this.isSubmittingRoom.set(true);
    const formData = this.roomForm.value;
    
    const request$ = this.editingRoom() 
      ? this.roomService.updateRoom(this.editingRoom()!.id, formData)
      : this.roomService.createRoom(formData);

    request$.subscribe({
      next: () => {
        this.toastService.success('Succès', this.editingRoom() ? 'Salle modifiée avec succès' : 'Salle créée avec succès');
        this.closeModal();
        this.loadData(); // reload
        this.isSubmittingRoom.set(false);
      },
      error: () => {
        this.toastService.error('Erreur', "Impossible d'enregistrer la salle");
        this.isSubmittingRoom.set(false);
      }
    });
  }
}
