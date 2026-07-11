import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AdminSidebarComponent } from '../../../shared/components/admin-sidebar/admin-sidebar.component';
import { AuditService, AuditLog, AuditFilter } from '../../../core/services/audit.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-admin-audit-page',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, AdminSidebarComponent],
  template: `
    <div class="min-h-screen bg-gray-50 flex">
      <!-- Sidebar -->
      <app-admin-sidebar></app-admin-sidebar>

      <!-- Main Content -->
      <main class="flex-1 ml-64 p-8 overflow-auto">
        <!-- Header -->
        <div class="mb-6 flex items-start justify-between">
          <div>
            <div class="flex items-center gap-3 mb-1">
              <h2 class="text-3xl font-bold font-display text-gray-900 tracking-tight">Journaux d'audit</h2>
              <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200">
                <span class="material-icons text-[14px]">admin_panel_settings</span> Accès restreint
              </span>
            </div>
            <p class="text-gray-500">Traçabilité de toutes les actions sensibles</p>
          </div>
          <button 
            (click)="exportCsv()"
            [disabled]="isExporting()"
            class="px-4 py-2 border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 rounded-lg text-sm font-bold shadow-sm transition-colors flex items-center gap-2 disabled:opacity-50">
            @if (isExporting()) {
              <span class="material-icons animate-spin text-[18px]">refresh</span>
            } @else {
              <span class="material-icons text-[18px]">download</span>
            }
            Exporter CSV
          </button>
        </div>

        <!-- Filtres -->
        <div class="bg-white rounded-xl border border-gray-200 shadow-sm p-4 mb-4 flex flex-wrap items-center gap-3">
          <div class="relative flex-1 min-w-[200px]">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span class="material-icons text-gray-400 text-[18px]">search</span>
            </div>
            <input 
              type="text" 
              [ngModel]="filters().search"
              (ngModelChange)="updateFilter('search', $event)"
              placeholder="Rechercher (email, détails...)" 
              class="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-amber-500 focus:border-amber-500">
          </div>
            
          <select 
            [ngModel]="filters().action"
            (ngModelChange)="updateFilter('action', $event)"
            class="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-amber-500 focus:border-amber-500 min-w-[180px]">
            <option value="all">Toutes les actions</option>
            <option value="DOCUMENT_ACCESS">Consultation document</option>
            <option value="RESERVATION_APPROVED">Approbation réservation</option>
            <option value="RESERVATION_REJECTED">Rejet réservation</option>
            <option value="PAYMENT_VALIDATED">Validation paiement</option>
            <option value="ROLE_CHANGED">Changement de rôle</option>
            <option value="GDPR_REQUEST">Demande RGPD</option>
            <option value="ACCOUNT_BLOCKED">Blocage compte</option>
            <option value="ACCOUNT_UNBLOCKED">Déblocage compte</option>
            <option value="AUTO_REJECTION">Rejet automatique</option>
            <option value="UNPAID_REMINDER">Relance impayé</option>
          </select>
          
          <input 
            type="date" 
            [ngModel]="filters().from"
            (ngModelChange)="updateFilter('from', $event)"
            class="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-amber-500 focus:border-amber-500">
            
          <span class="text-gray-400">-</span>

          <input 
            type="date" 
            [ngModel]="filters().to"
            (ngModelChange)="updateFilter('to', $event)"
            class="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-amber-500 focus:border-amber-500">
            
          <button 
            (click)="applyFilters()"
            class="px-4 py-2 bg-gray-900 text-white font-bold rounded-lg hover:bg-gray-800 transition-colors text-sm shadow-sm ml-auto">
            Filtrer
          </button>
        </div>

        <!-- Résumé stats -->
        <div class="px-2 mb-3 text-xs font-medium text-gray-500 flex items-center gap-4">
          <span class="flex items-center gap-1">
            <span class="material-icons text-[16px] text-amber-500">list_alt</span>
            <strong class="text-gray-900">{{ total() }}</strong> entrées trouvées
          </span>
          <span class="text-gray-300">|</span>
          <span class="flex items-center gap-1">
            <span class="material-icons text-[16px]">calendar_today</span>
            Période : <strong class="text-gray-900">{{ dateRange() }}</strong>
          </span>
          <span class="text-gray-300">|</span>
          <span class="flex items-center gap-1">
            <span class="material-icons text-[16px] text-gray-400">smart_toy</span>
            <strong class="text-gray-900">{{ systemCount() }}</strong> actions automatiques (système)
          </span>
        </div>

        <!-- TABLE LOGS -->
        <div class="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          @if (isLoading()) {
            <div class="p-12 flex justify-center">
              <span class="material-icons animate-spin text-amber-500 text-4xl">refresh</span>
            </div>
          } @else if (logs().length === 0) {
            <div class="p-12 text-center">
              <span class="material-icons text-gray-300 text-4xl mb-3">manage_search</span>
              <h3 class="text-lg font-bold text-gray-900 mb-1">Aucun journal trouvé</h3>
              <p class="text-gray-500 text-sm">Modifiez vos filtres de recherche.</p>
            </div>
          } @else {
            <div class="overflow-x-auto">
              <table class="w-full text-left whitespace-nowrap text-xs sm:text-sm">
                <thead class="bg-gray-50 border-b border-gray-200 text-gray-500 font-medium">
                  <tr>
                    <th class="px-4 py-3">Timestamp</th>
                    <th class="px-4 py-3">Utilisateur</th>
                    <th class="px-4 py-3">Rôle</th>
                    <th class="px-4 py-3">Action</th>
                    <th class="px-4 py-3">Cible</th>
                    <th class="px-4 py-3">IP</th>
                    <th class="px-4 py-3 w-1/4">Détails</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-100">
                  @for (log of logs(); track log.id) {
                    <tr [class]="rowClass(log)" class="hover:bg-gray-50/80 transition-colors border-l-4">
                      <td class="px-4 py-3 font-mono text-xs text-gray-500">
                        {{ log.timestamp | date:'dd/MM/yy HH:mm:ss' }}
                      </td>
                      <td class="px-4 py-3 truncate max-w-[150px]">
                        <span class="font-medium text-gray-900" [title]="log.userEmail">{{ log.userEmail }}</span>
                      </td>
                      <td class="px-4 py-3">
                        <span class="px-1.5 py-0.5 rounded text-[10px] font-bold border"
                              [class.bg-gray-100]="log.isSystem" [class.text-gray-500]="log.isSystem" [class.border-gray-200]="log.isSystem"
                              [class.bg-blue-50]="!log.isSystem" [class.text-blue-700]="!log.isSystem" [class.border-blue-100]="!log.isSystem">
                          {{ log.userRole }}
                        </span>
                      </td>
                      <td class="px-4 py-3">
                        <span class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold"
                              [class]="getActionBadgeClass(log)">
                          {{ log.action }}
                        </span>
                      </td>
                      <td class="px-4 py-3 font-mono text-xs text-gray-600">
                        {{ log.targetType }}:{{ log.targetId }}
                      </td>
                      <td class="px-4 py-3 font-mono text-[11px] text-gray-400">
                        {{ log.ipAddress }}
                      </td>
                      <td class="px-4 py-3">
                        <div class="flex items-center justify-between gap-2">
                          <span class="truncate max-w-[200px] text-gray-600" [title]="log.details">{{ log.details }}</span>
                          <button (click)="toggleExpand(log.id)" class="p-1 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded transition-colors">
                            <span class="material-icons text-[16px]">{{ expandedId() === log.id ? 'expand_less' : 'expand_more' }}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                    
                    <!-- Expanded Row -->
                    @if (expandedId() === log.id) {
                      <tr class="bg-gray-50/80 border-b border-gray-200">
                        <td colspan="7" class="px-6 py-4">
                          <div class="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                            <h4 class="font-bold text-gray-900 text-sm mb-2 flex items-center gap-2">
                              <span class="material-icons text-gray-400 text-[18px]">info</span>
                              Détails complets de l'événement
                            </h4>
                            <p class="text-sm text-gray-700 whitespace-normal leading-relaxed mb-4">
                              {{ log.details }}
                            </p>
                            @if (log.action === 'DOCUMENT_ACCESS') {
                              <div class="bg-amber-50 text-amber-800 p-3 rounded border border-amber-100 text-xs flex items-start gap-2">
                                <span class="material-icons text-[16px] text-amber-500 mt-0.5">policy</span>
                                <div>
                                  <strong class="block mb-0.5">Contexte de conformité (Accès aux données personnelles)</strong>
                                  L'administrateur a consulté des documents d'identité ou des scans de chèques. 
                                  Cet accès est strictement enregistré pour répondre aux exigences d'auditabilité des données privées.
                                </div>
                              </div>
                            }
                            <div class="mt-4 pt-4 border-t border-gray-100 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                              <div>
                                <span class="block text-gray-400 font-medium mb-0.5">ID Événement</span>
                                <span class="font-mono text-gray-800">{{ log.id }}</span>
                              </div>
                              <div>
                                <span class="block text-gray-400 font-medium mb-0.5">Source IP</span>
                                <span class="font-mono text-gray-800">{{ log.ipAddress }}</span>
                              </div>
                              <div>
                                <span class="block text-gray-400 font-medium mb-0.5">Type Cible</span>
                                <span class="font-mono text-gray-800">{{ log.targetType }}</span>
                              </div>
                              <div>
                                <span class="block text-gray-400 font-medium mb-0.5">ID Cible</span>
                                <span class="font-mono text-gray-800">{{ log.targetId }}</span>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    }
                  }
                </tbody>
              </table>
            </div>

            <!-- Pagination -->
            <div class="px-4 py-3 border-t border-gray-200 flex items-center justify-between bg-white">
              <p class="text-sm text-gray-500">
                Page <strong class="font-medium">{{ currentPage() }}</strong> sur <strong class="font-medium">{{ totalPages() }}</strong>
              </p>
              <div class="flex items-center gap-1">
                <button 
                  [disabled]="currentPage() === 1"
                  (click)="goToPage(currentPage() - 1)"
                  class="p-1 rounded text-gray-500 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                  <span class="material-icons">chevron_left</span>
                </button>
                <button 
                  [disabled]="currentPage() === totalPages() || totalPages() === 0"
                  (click)="goToPage(currentPage() + 1)"
                  class="p-1 rounded text-gray-500 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                  <span class="material-icons">chevron_right</span>
                </button>
              </div>
            </div>
          }
        </div>
      </main>
    </div>
  `
})
export class AdminAuditPageComponent implements OnInit {
  auditService = inject(AuditService);
  toastService = inject(ToastService);

  logs = signal<AuditLog[]>([]);
  total = signal(0);
  systemCount = signal(0);
  currentPage = signal(1);
  totalPages = signal(1);
  isLoading = signal(true);
  isExporting = signal(false);

  filters = signal<AuditFilter>({
    search: '',
    action: 'all',
    from: '',
    to: ''
  });

  expandedId = signal<string | null>(null);

  dateRange = computed(() => {
    const f = this.filters();
    if (f.from && f.to) return `${f.from} au ${f.to}`;
    if (f.from) return `Depuis le ${f.from}`;
    if (f.to) return `Jusqu'au ${f.to}`;
    return 'Toutes dates';
  });

  ngOnInit() {
    this.loadLogs();
  }

  updateFilter(key: keyof AuditFilter, value: string) {
    this.filters.update(f => ({ ...f, [key]: value }));
  }

  loadLogs() {
    this.isLoading.set(true);
    this.expandedId.set(null);
    this.auditService.getLogs(this.filters(), this.currentPage()).subscribe({
      next: (res) => {
        this.logs.set(res.data);
        this.total.set(res.total);
        this.currentPage.set(res.page);
        this.totalPages.set(res.totalPages);
        this.systemCount.set(res.systemCount);
        this.isLoading.set(false);
      },
      error: () => {
        this.toastService.error('Erreur', "Impossible de charger les logs d'audit");
        this.isLoading.set(false);
      }
    });
  }

  applyFilters() {
    this.currentPage.set(1);
    this.loadLogs();
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
      this.loadLogs();
    }
  }

  toggleExpand(id: string) {
    this.expandedId.set(this.expandedId() === id ? null : id);
  }

  rowClass(log: AuditLog): string {
    if (log.isSystem) return 'bg-gray-50 italic text-gray-500 border-l-gray-300';
    if (log.action === 'DOCUMENT_ACCESS') return 'bg-amber-50/30 border-l-amber-400';
    if (log.action === 'ROLE_CHANGED') return 'bg-blue-50/30 border-l-blue-400';
    return 'bg-white border-l-transparent';
  }

  getActionBadgeClass(log: AuditLog): string {
    if (log.isSystem || log.action.startsWith('AUTO_')) return 'bg-gray-100 text-gray-600';
    if (log.action === 'DOCUMENT_ACCESS') return 'bg-amber-100 text-amber-800';
    if (log.action === 'RESERVATION_APPROVED' || log.action === 'PAYMENT_VALIDATED' || log.action === 'ACCOUNT_UNBLOCKED') return 'bg-emerald-100 text-emerald-800';
    if (log.action === 'RESERVATION_REJECTED' || log.action === 'ACCOUNT_BLOCKED') return 'bg-red-100 text-red-800';
    if (log.action === 'ROLE_CHANGED' || log.action === 'GDPR_REQUEST') return 'bg-blue-100 text-blue-800';
    return 'bg-gray-100 text-gray-800';
  }

  exportCsv() {
    this.isExporting.set(true);
    this.auditService.exportCsv(this.filters()).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `audit-export-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        this.isExporting.set(false);
        this.toastService.success('Succès', 'Export CSV généré');
      },
      error: () => {
        this.toastService.error('Erreur', "Impossible de générer l'export");
        this.isExporting.set(false);
      }
    });
  }
}
