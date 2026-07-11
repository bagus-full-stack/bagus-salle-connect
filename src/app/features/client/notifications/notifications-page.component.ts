import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NotificationService, AppNotification, NotifPreferences } from '../../../core/services/notification.service';
import { ToastService } from '../../../core/services/toast.service';

type TabFilter = 'ALL' | 'UNREAD' | 'RESERVATIONS' | 'PAYMENTS' | 'ACCOUNT';

interface GroupedNotifications {
  label: string;
  items: AppNotification[];
}

@Component({
  selector: 'app-notifications-page',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="min-h-screen bg-gray-50 flex flex-col">
      <!-- NAVBAR -->
      <header class="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center shadow-sm">
              <span class="material-icons text-white text-[16px]">meeting_room</span>
            </div>
            <span class="text-xl font-bold font-display tracking-tight text-gray-900">WorkSpace Pro</span>
          </div>
          <div class="flex items-center gap-4">
            <button routerLink="/client/notifications" class="relative w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 transition-colors">
              <span class="material-icons text-[18px]">notifications</span>
              @if (unreadCount() > 0) {
                <span class="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white">
                  {{ unreadCount() > 9 ? '9+' : unreadCount() }}
                </span>
              }
            </button>
            <div class="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-700 font-bold text-sm cursor-pointer" routerLink="/client/profile">
              JD
            </div>
          </div>
        </div>

        <!-- SUB-NAV TABS -->
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav class="flex gap-6 border-b border-gray-200 overflow-x-auto">
            <a routerLink="/client/dashboard" class="py-3 px-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-gray-300 transition-colors whitespace-nowrap">
              Vue d'ensemble
            </a>
            <a routerLink="/client/reservations" class="py-3 px-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-gray-300 transition-colors whitespace-nowrap">
              Mes réservations
            </a>
            <a routerLink="/client/invoices" class="py-3 px-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-gray-300 transition-colors whitespace-nowrap">
              Mes factures
            </a>
            <a routerLink="/client/profile" class="py-3 px-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-gray-300 transition-colors whitespace-nowrap">
              Mon profil
            </a>
          </nav>
        </div>
      </header>

      <!-- MAIN CONTENT -->
      <main class="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        
        <div class="lg:grid lg:grid-cols-[2fr_1fr] gap-8">
          
          <!-- COLONNE GAUCHE -->
          <div>
            <!-- HEADER ROW -->
            <div class="flex items-center justify-between mb-6">
              <h1 class="text-2xl font-bold font-display text-gray-900 tracking-tight">Mes notifications</h1>
              @if (unreadCount() > 0) {
                <button 
                  (click)="markAllRead()"
                  [disabled]="isMarkingAll()"
                  class="text-sm font-medium text-amber-600 hover:text-amber-700 disabled:opacity-50">
                  Tout marquer comme lu
                </button>
              }
            </div>

            <!-- FILTER TABS -->
            <div class="flex gap-2 overflow-x-auto pb-2 mb-6 border-b border-gray-200">
              <button 
                (click)="activeTab.set('ALL')"
                [ngClass]="activeTab() === 'ALL' ? 'text-gray-900 border-b-2 border-gray-900 font-bold' : 'text-gray-500 hover:text-gray-700 font-medium'"
                class="px-2 py-2 text-sm transition-colors whitespace-nowrap">
                Toutes ({{ notifications().length }})
              </button>
              <button 
                (click)="activeTab.set('UNREAD')"
                [ngClass]="activeTab() === 'UNREAD' ? 'text-gray-900 border-b-2 border-gray-900 font-bold' : 'text-gray-500 hover:text-gray-700 font-medium'"
                class="px-2 py-2 text-sm transition-colors whitespace-nowrap">
                Non lues ({{ unreadCount() }})
              </button>
              <button 
                (click)="activeTab.set('RESERVATIONS')"
                [ngClass]="activeTab() === 'RESERVATIONS' ? 'text-gray-900 border-b-2 border-gray-900 font-bold' : 'text-gray-500 hover:text-gray-700 font-medium'"
                class="px-2 py-2 text-sm transition-colors whitespace-nowrap">
                Réservations
              </button>
              <button 
                (click)="activeTab.set('PAYMENTS')"
                [ngClass]="activeTab() === 'PAYMENTS' ? 'text-gray-900 border-b-2 border-gray-900 font-bold' : 'text-gray-500 hover:text-gray-700 font-medium'"
                class="px-2 py-2 text-sm transition-colors whitespace-nowrap">
                Paiements
              </button>
              <button 
                (click)="activeTab.set('ACCOUNT')"
                [ngClass]="activeTab() === 'ACCOUNT' ? 'text-gray-900 border-b-2 border-gray-900 font-bold' : 'text-gray-500 hover:text-gray-700 font-medium'"
                class="px-2 py-2 text-sm transition-colors whitespace-nowrap">
                Compte
              </button>
            </div>

            <!-- GROUPES PAR DATE -->
            @if (isLoading()) {
              <div class="flex flex-col items-center justify-center py-12">
                <span class="material-icons animate-spin text-amber-500 text-3xl mb-3">refresh</span>
                <p class="text-gray-500 text-sm font-medium">Chargement des notifications...</p>
              </div>
            } @else {
              <div class="space-y-6">
                @for (group of groupedNotifications(); track group.label) {
                  <div>
                    <h3 class="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 ml-2">{{ group.label }}</h3>
                    <div class="space-y-2">
                      @for (notif of group.items; track notif.id) {
                        <!-- NOTIFICATION ITEM -->
                        <div 
                          class="group relative flex gap-4 p-4 rounded-xl cursor-pointer transition-colors shadow-sm"
                          [ngClass]="notif.isRead ? 'bg-white border border-gray-200' : 'bg-blue-50/50 border border-blue-100 border-l-4 border-l-blue-500'"
                          (click)="markAsRead(notif)">
                          
                          <!-- ICON -->
                          <div class="flex-shrink-0 mt-1">
                            @switch (notif.type) {
                              @case ('RESERVATION_APPROVED') { <span class="material-icons text-emerald-500">check_circle</span> }
                              @case ('RESERVATION_REJECTED') { <span class="material-icons text-red-500">cancel</span> }
                              @case ('PAYMENT_REMINDER') { <span class="material-icons text-amber-500">warning</span> }
                              @case ('PAYMENT_VALIDATED') { <span class="material-icons text-emerald-500">monetization_on</span> }
                              @case ('AUTO_REJECTION') { <span class="material-icons text-gray-500">smart_toy</span> }
                              @case ('ACTION_REQUIRED') { <span class="material-icons text-blue-500">priority_high</span> }
                            }
                          </div>

                          <!-- CONTENT -->
                          <div class="flex-1 min-w-0 pr-8">
                            <div class="flex justify-between items-start gap-2 mb-1">
                              <h4 class="text-sm font-semibold text-gray-900 truncate">
                                {{ notif.title }}
                                @if (notif.urgencyLevel === 'high') {
                                  <span class="inline-block ml-2 px-1.5 py-0.5 bg-red-100 text-red-700 text-[10px] font-bold rounded-full uppercase tracking-wide animate-pulse">Urgent</span>
                                }
                              </h4>
                              <span class="text-xs text-gray-400 whitespace-nowrap flex-shrink-0">{{ notif.createdAt | date:'HH:mm' }}</span>
                            </div>
                            <p class="text-sm text-gray-600 line-clamp-2 leading-relaxed mb-2">{{ notif.body }}</p>
                            
                            @if (notif.ctaLabel && notif.ctaRoute) {
                              <a [routerLink]="notif.ctaRoute" class="inline-block text-sm font-medium text-amber-600 hover:text-amber-700 transition-colors">
                                {{ notif.ctaLabel }} →
                              </a>
                            }
                          </div>

                          <!-- ACTIONS (Hover) -->
                          <div class="absolute right-4 top-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                            <button 
                              (click)="$event.stopPropagation(); toggleRead(notif)"
                              class="w-8 h-8 flex items-center justify-center rounded-full bg-white hover:bg-gray-100 text-gray-500 hover:text-gray-700 shadow-sm border border-gray-200"
                              title="Marquer comme {{ notif.isRead ? 'non lu' : 'lu' }}">
                              <span class="material-icons text-[16px]">{{ notif.isRead ? 'mark_email_unread' : 'mark_email_read' }}</span>
                            </button>
                            <button 
                              (click)="$event.stopPropagation(); deleteNotif(notif.id)"
                              class="w-8 h-8 flex items-center justify-center rounded-full bg-white hover:bg-red-50 text-gray-500 hover:text-red-600 shadow-sm border border-gray-200"
                              title="Supprimer">
                              <span class="material-icons text-[16px]">delete</span>
                            </button>
                          </div>
                        </div>
                      }
                    </div>
                  </div>
                }

                @if (groupedNotifications().length === 0) {
                  <div class="bg-white border border-gray-200 rounded-xl p-12 text-center">
                    <div class="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span class="material-icons text-gray-400 text-3xl">notifications_off</span>
                    </div>
                    <h3 class="text-lg font-bold text-gray-900 mb-1">Aucune notification</h3>
                    <p class="text-sm text-gray-500">
                      Vous n'avez aucune notification correspondante.
                    </p>
                  </div>
                }
              </div>
            }
          </div>

          <!-- COLONNE DROITE (Préférences) -->
          <div class="mt-8 lg:mt-0">
            <div class="sticky top-24">
              <div class="bg-white shadow-sm border border-gray-200 rounded-xl p-5 mb-6">
                <h2 class="text-lg font-bold font-display text-gray-900 mb-4 tracking-tight">Préférences de notification</h2>
                
                @if (isPrefsLoading()) {
                  <div class="flex justify-center py-6">
                    <span class="material-icons animate-spin text-amber-500 text-2xl">refresh</span>
                  </div>
                } @else if (preferences(); as prefs) {
                  <div class="space-y-4 mb-6">
                    <!-- EMAIL PREFS -->
                    <div class="flex justify-between items-center py-3 border-b border-gray-100">
                      <div class="pr-4">
                        <div class="text-sm font-medium text-gray-900">Approbation de réservation</div>
                        <div class="text-xs text-gray-500">Email envoyé quand une réservation est validée</div>
                      </div>
                      <label class="relative inline-flex items-center cursor-pointer flex-shrink-0">
                        <input type="checkbox" [(ngModel)]="prefs.approvalEmail" class="sr-only peer">
                        <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-amber-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                      </label>
                    </div>

                    <div class="flex justify-between items-center py-3 border-b border-gray-100">
                      <div class="pr-4">
                        <div class="text-sm font-medium text-gray-900">Relance de paiement</div>
                        <div class="text-xs text-gray-500">Rappels pour les factures non payées</div>
                      </div>
                      <label class="relative inline-flex items-center cursor-pointer flex-shrink-0">
                        <input type="checkbox" [(ngModel)]="prefs.paymentReminderEmail" class="sr-only peer">
                        <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-amber-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                      </label>
                    </div>

                    <div class="flex justify-between items-center py-3 border-b border-gray-100">
                      <div class="pr-4">
                        <div class="text-sm font-medium text-gray-900">Rejet ou annulation</div>
                        <div class="text-xs text-gray-500">Notifié en cas de refus d'une demande</div>
                      </div>
                      <label class="relative inline-flex items-center cursor-pointer flex-shrink-0">
                        <input type="checkbox" [(ngModel)]="prefs.rejectionEmail" class="sr-only peer">
                        <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-amber-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                      </label>
                    </div>

                    <div class="flex justify-between items-center py-3 border-b border-gray-100">
                      <div class="pr-4">
                        <div class="text-sm font-medium text-gray-900">Validation de chèque</div>
                        <div class="text-xs text-gray-500">Confirmation d'encaissement</div>
                      </div>
                      <label class="relative inline-flex items-center cursor-pointer flex-shrink-0">
                        <input type="checkbox" [(ngModel)]="prefs.chequeValidatedEmail" class="sr-only peer">
                        <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-amber-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                      </label>
                    </div>
                  </div>

                  <button 
                    (click)="savePreferences()"
                    [disabled]="isSavingPrefs()"
                    class="w-full flex justify-center items-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-white bg-amber-500 hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-colors disabled:opacity-50">
                    @if (isSavingPrefs()) {
                      <span class="material-icons animate-spin text-[18px] mr-2">refresh</span>
                    }
                    Enregistrer mes préférences
                  </button>
                }

                <!-- SMS V2 -->
                <div class="mt-8 opacity-60">
                  <h3 class="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <span class="material-icons text-[18px]">sms</span>
                    Notifications SMS
                    <span class="bg-gray-200 text-gray-700 text-[10px] uppercase px-2 py-0.5 rounded-full font-bold">Bientôt</span>
                  </h3>
                  <div class="text-sm text-gray-500 p-3 bg-gray-50 rounded-lg border border-gray-100">
                    Cette fonctionnalité sera disponible prochainement pour vous alerter en temps réel.
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  `
})
export class NotificationsPageComponent implements OnInit {
  notificationService = inject(NotificationService);
  toastService = inject(ToastService);

  notifications = signal<AppNotification[]>([]);
  preferences = signal<NotifPreferences | null>(null);
  
  isLoading = signal(true);
  isPrefsLoading = signal(true);
  isMarkingAll = signal(false);
  isSavingPrefs = signal(false);

  activeTab = signal<TabFilter>('ALL');

  unreadCount = computed(() => this.notifications().filter(n => !n.isRead).length);

  groupedNotifications = computed(() => {
    let filtered = this.notifications();
    const tab = this.activeTab();

    if (tab === 'UNREAD') filtered = filtered.filter(n => !n.isRead);
    else if (tab === 'RESERVATIONS') filtered = filtered.filter(n => n.type === 'RESERVATION_APPROVED' || n.type === 'RESERVATION_REJECTED' || n.type === 'AUTO_REJECTION');
    else if (tab === 'PAYMENTS') filtered = filtered.filter(n => n.type === 'PAYMENT_REMINDER' || n.type === 'PAYMENT_VALIDATED');
    else if (tab === 'ACCOUNT') filtered = filtered.filter(n => n.type === 'ACTION_REQUIRED');

    // Grouping by date pseudo-logic
    const groups: { [key: string]: AppNotification[] } = {};
    const now = new Date();
    
    filtered.forEach(notif => {
      const date = new Date(notif.createdAt);
      const diffTime = Math.abs(now.getTime() - date.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
      
      let label = "Aujourd'hui";
      if (diffDays > 1 && diffDays <= 7) label = 'Cette semaine';
      else if (diffDays > 7) label = 'Ce mois';

      if (!groups[label]) groups[label] = [];
      groups[label].push(notif);
    });

    const orderedLabels = ["Aujourd'hui", 'Cette semaine', 'Ce mois'];
    
    return orderedLabels
      .filter(label => groups[label] && groups[label].length > 0)
      .map(label => ({
        label,
        items: groups[label].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      }));
  });

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.isLoading.set(true);
    this.isPrefsLoading.set(true);

    this.notificationService.getAll().subscribe({
      next: (data) => {
        this.notifications.set(data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
        this.isLoading.set(false);
      },
      error: () => {
        this.toastService.error('Erreur', 'Impossible de charger vos notifications.');
        this.isLoading.set(false);
      }
    });

    this.notificationService.getPreferences().subscribe({
      next: (data) => {
        this.preferences.set(data);
        this.isPrefsLoading.set(false);
      },
      error: () => {
        this.isPrefsLoading.set(false);
      }
    });
  }

  markAsRead(notif: AppNotification) {
    if (notif.isRead) return;
    
    // Optimistic update
    this.updateNotifState(notif.id, { isRead: true });
    
    this.notificationService.markAsRead(notif.id).subscribe({
      error: () => {
        // Revert on error
        this.updateNotifState(notif.id, { isRead: false });
        this.toastService.error('Erreur', 'Action impossible.');
      }
    });
  }

  toggleRead(notif: AppNotification) {
    const newState = !notif.isRead;
    this.updateNotifState(notif.id, { isRead: newState });
    
    this.notificationService.markAsRead(notif.id).subscribe({
      error: () => {
        this.updateNotifState(notif.id, { isRead: !newState });
      }
    });
  }

  markAllRead() {
    this.isMarkingAll.set(true);
    
    // Optimistic
    const previousState = this.notifications();
    this.notifications.update(notifs => notifs.map(n => ({ ...n, isRead: true })));

    this.notificationService.markAllRead().subscribe({
      next: () => {
        this.isMarkingAll.set(false);
      },
      error: () => {
        this.notifications.set(previousState);
        this.isMarkingAll.set(false);
        this.toastService.error('Erreur', 'Action impossible.');
      }
    });
  }

  deleteNotif(id: string) {
    const previousState = this.notifications();
    this.notifications.update(notifs => notifs.filter(n => n.id !== id));

    this.notificationService.delete(id).subscribe({
      error: () => {
        this.notifications.set(previousState);
        this.toastService.error('Erreur', 'Impossible de supprimer la notification.');
      }
    });
  }

  savePreferences() {
    const prefs = this.preferences();
    if (!prefs) return;

    this.isSavingPrefs.set(true);
    this.notificationService.savePreferences(prefs).subscribe({
      next: () => {
        this.toastService.success('Succès', 'Vos préférences ont été enregistrées.');
        this.isSavingPrefs.set(false);
      },
      error: () => {
        this.toastService.error('Erreur', "Impossible d'enregistrer vos préférences.");
        this.isSavingPrefs.set(false);
      }
    });
  }

  private updateNotifState(id: string, partial: Partial<AppNotification>) {
    this.notifications.update(notifs => 
      notifs.map(n => n.id === id ? { ...n, ...partial } : n)
    );
  }
}
