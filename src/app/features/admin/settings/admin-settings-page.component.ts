import { Component, ChangeDetectionStrategy, signal, computed, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SettingsService, SystemSettings } from './settings.service';
import { ToastService } from '../../../core/services/toast.service';
import { ConfirmService } from '../../../core/services/confirm.service';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-admin-settings-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SkeletonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div class="max-w-4xl mx-auto">
        <div class="mb-8">
          <h2 class="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">Paramètres Système</h2>
          <p class="mt-1 text-sm text-gray-500">Configuration globale des règles métier et de la communication.</p>
        </div>

        @if (isLoading()) {
          <div class="space-y-6">
            <app-skeleton type="kpi-card"></app-skeleton>
            <app-skeleton type="kpi-card"></app-skeleton>
            <app-skeleton type="kpi-card"></app-skeleton>
          </div>
        } @else {
          <!-- RÈGLES DE RÉSERVATION -->
          <div class="bg-white shadow overflow-hidden sm:rounded-lg mb-6 border border-gray-200">
            <div class="px-4 py-5 border-b border-gray-200 sm:px-6 bg-gray-50">
              <h3 class="text-lg leading-6 font-medium text-gray-900">Règles de Réservation</h3>
            </div>
            <form [formGroup]="reservationForm" (ngSubmit)="saveReservationRules()" class="px-4 py-5 sm:p-6">
              <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label class="block text-sm font-medium text-gray-700">Délai d'approbation (jours)</label>
                  <input type="number" formControlName="approvalDeadlineDays" class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700">Annulation gratuite (h avant événement)</label>
                  <input type="number" formControlName="freeCancellationHours" class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700">Taux de pénalité (%)</label>
                  <input type="number" formControlName="penaltyRate" class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700">Expiration pénalité (mois)</label>
                  <input type="number" formControlName="penaltyExpiryMonths" class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                </div>
              </div>
              <div class="mt-5 flex justify-end">
                <button type="submit" [disabled]="savingSection() === 'reservation'" class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50">
                  @if (savingSection() === 'reservation') { Enregistrement... } @else { Enregistrer }
                </button>
              </div>
            </form>
          </div>

          <!-- FACTURATION -->
          <div class="bg-white shadow overflow-hidden sm:rounded-lg mb-6 border border-gray-200">
            <div class="px-4 py-5 border-b border-gray-200 sm:px-6 bg-gray-50">
              <h3 class="text-lg leading-6 font-medium text-gray-900">Facturation</h3>
            </div>
            <form [formGroup]="billingForm" (ngSubmit)="saveBilling()" class="px-4 py-5 sm:p-6">
              <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label class="block text-sm font-medium text-gray-700">Taux TVA (%)</label>
                  <input type="number" formControlName="tvaRate" class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                </div>
              </div>
              <div class="mt-5 flex justify-end">
                <button type="submit" [disabled]="savingSection() === 'billing'" class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50">
                  @if (savingSection() === 'billing') { Enregistrement... } @else { Enregistrer }
                </button>
              </div>
            </form>
          </div>

          <!-- RELANCES -->
          <div class="bg-white shadow overflow-hidden sm:rounded-lg mb-6 border border-gray-200">
            <div class="px-4 py-5 border-b border-gray-200 sm:px-6 bg-gray-50">
              <h3 class="text-lg leading-6 font-medium text-gray-900">Relances & Impayés</h3>
            </div>
            <form [formGroup]="remindersForm" (ngSubmit)="saveReminders()" class="px-4 py-5 sm:p-6">
              <div class="grid grid-cols-1 gap-6 sm:grid-cols-3">
                <div>
                  <label class="block text-sm font-medium text-gray-700">1ère relance (J+)</label>
                  <input type="number" formControlName="firstReminderDaysAfterEvent" class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700">2ème relance (J+)</label>
                  <input type="number" formControlName="secondReminderDaysAfterEvent" class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700">Max relances (avant blocage)</label>
                  <input type="number" formControlName="maxPaymentReminders" class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                </div>
              </div>
              
              <div class="mt-4 p-4 bg-gray-50 rounded-md">
                <p class="text-sm font-medium text-gray-700 mb-2">Timeline calculée :</p>
                <div class="text-sm text-gray-600 flex items-center space-x-2">
                  <span>Fin Événement (J)</span>
                  <svg class="h-4 w-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clip-rule="evenodd"></path></svg>
                  <span>Relance 1 (J+{{remindersForm.value.firstReminderDaysAfterEvent}})</span>
                  <svg class="h-4 w-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clip-rule="evenodd"></path></svg>
                  <span>Relance 2 (J+{{remindersForm.value.secondReminderDaysAfterEvent}})</span>
                  <svg class="h-4 w-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clip-rule="evenodd"></path></svg>
                  <span class="text-red-600 font-medium">Blocage Compte</span>
                </div>
              </div>

              <div class="mt-5 flex justify-end">
                <button type="submit" [disabled]="savingSection() === 'reminders'" class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50">
                  @if (savingSection() === 'reminders') { Enregistrement... } @else { Enregistrer }
                </button>
              </div>
            </form>
          </div>

          <!-- RGPD -->
          <div class="bg-white shadow overflow-hidden sm:rounded-lg mb-6 border border-gray-200">
            <div class="px-4 py-5 border-b border-gray-200 sm:px-6 bg-gray-50">
              <h3 class="text-lg leading-6 font-medium text-gray-900">RGPD & Purge</h3>
            </div>
            <form [formGroup]="gdprForm" (ngSubmit)="saveGdpr()" class="px-4 py-5 sm:p-6 border-b border-gray-100">
              <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label class="block text-sm font-medium text-gray-700">Rétention documents (jours)</label>
                  <input type="number" formControlName="documentRetentionDays" class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                  <p class="mt-1 text-xs text-gray-500">Temps de conservation des chèques/CNI après validation.</p>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700">Anonymisation inactifs (années)</label>
                  <input type="number" formControlName="inactivityAnonymizationYears" class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                </div>
              </div>
              <div class="mt-5 flex justify-end">
                <button type="submit" [disabled]="savingSection() === 'gdpr'" class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50">
                  @if (savingSection() === 'gdpr') { Enregistrement... } @else { Enregistrer }
                </button>
              </div>
            </form>
            
            <div class="px-4 py-5 sm:p-6 bg-amber-50">
              <h4 class="text-md font-medium text-amber-900 mb-2">Publier une nouvelle version de la politique RGPD</h4>
              <p class="text-sm text-amber-700 mb-4">Cette action forcera tous les utilisateurs à accepter les nouvelles conditions lors de leur prochaine connexion.</p>
              
              <div class="flex items-center space-x-4">
                <input type="text" [formControl]="gdprSummaryCtrl" placeholder="Résumé court des changements..." class="flex-1 border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-amber-500 focus:border-amber-500 sm:text-sm">
                <button type="button" (click)="publishGdprVersion()" [disabled]="!gdprSummaryCtrl.value" class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-amber-600 hover:bg-amber-700 disabled:opacity-50">
                  Publier
                </button>
              </div>
            </div>
          </div>
          
          <!-- EMAIL TEST -->
          <div class="bg-white shadow overflow-hidden sm:rounded-lg border border-gray-200">
            <div class="px-4 py-5 border-b border-gray-200 sm:px-6 bg-gray-50">
              <h3 class="text-lg leading-6 font-medium text-gray-900">Test Email (SMTP/Mailjet)</h3>
            </div>
            <div class="px-4 py-5 sm:p-6">
               <div class="flex items-end space-x-4">
                <div class="flex-1">
                  <label class="block text-sm font-medium text-gray-700">Adresse email de test</label>
                  <input type="email" [formControl]="testEmailCtrl" class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                </div>
                <button type="button" (click)="testEmailConfig()" [disabled]="testEmailCtrl.invalid" class="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50">
                  Envoyer un test
                </button>
              </div>
            </div>
          </div>

        }
      </div>
    </div>
  `
})
export class AdminSettingsPageComponent implements OnInit {
  settingsService = inject(SettingsService);
  toastService = inject(ToastService);
  confirmService = inject(ConfirmService);
  fb = inject(FormBuilder);
  
  settings = signal<SystemSettings | null>(null);
  isLoading = signal(true);
  savingSection = signal<string | null>(null);
  
  reservationForm = this.fb.group({
    approvalDeadlineDays: [7, [Validators.required, Validators.min(1)]],
    freeCancellationHours: [24, [Validators.required, Validators.min(0)]],
    penaltyRate: [0.10, [Validators.required, Validators.min(0), Validators.max(1)]],
    penaltyExpiryMonths: [12, [Validators.required, Validators.min(1)]]
  });
  
  billingForm = this.fb.group({
    tvaRate: [0.18, [Validators.required, Validators.min(0), Validators.max(1)]]
  });
  
  remindersForm = this.fb.group({
    maxPaymentReminders: [2, [Validators.required, Validators.min(1)]],
    firstReminderDaysAfterEvent: [1, [Validators.required, Validators.min(1)]],
    secondReminderDaysAfterEvent: [7, [Validators.required, Validators.min(2)]]
  });
  
  gdprForm = this.fb.group({
    documentRetentionDays: [90, [Validators.required, Validators.min(1)]],
    inactivityAnonymizationYears: [3, [Validators.required, Validators.min(1)]]
  });
  
  gdprSummaryCtrl = this.fb.control('', [Validators.required]);
  testEmailCtrl = this.fb.control('admin@sallesconnect.com', [Validators.required, Validators.email]);

  // Handle automatic recalculation in template for Reminders timeline
  // We can just rely on Angular change detection with formGroup value

  ngOnInit() {
    this.settingsService.getSettings().subscribe({
      next: (data) => {
        this.settings.set(data);
        this.reservationForm.patchValue(data);
        this.billingForm.patchValue(data);
        this.remindersForm.patchValue(data);
        this.gdprForm.patchValue(data);
        this.isLoading.set(false);
      },
      error: () => {
        this.toastService.error('Erreur', 'Impossible de charger les paramètres.');
        this.isLoading.set(false);
      }
    });
  }
  
  saveSection(section: string, sectionKey: string, dto: any, service$: Observable<any>) {
    this.confirmService.open({
      type: 'neutral',
      title: 'Enregistrer les modifications ?',
      message: 'Ces changements s\'appliquent immédiatement en production.',
      confirmLabel: 'Enregistrer',
      cancelLabel: 'Annuler'
    }).subscribe(confirmed => {
      if (!confirmed) return;
      this.savingSection.set(sectionKey);
      service$.subscribe({
        next: () => {
          this.toastService.success('Paramètres enregistrés', `Section "${section}" mise à jour.`);
          this.savingSection.set(null);
        },
        error: () => {
          this.toastService.error('Erreur', 'Impossible d\'enregistrer les paramètres.');
          this.savingSection.set(null);
        }
      });
    });
  }
  
  saveReservationRules() {
    if (this.reservationForm.invalid) return;
    this.saveSection('Règles réservation', 'reservation', this.reservationForm.value, this.settingsService.updateReservationRules(this.reservationForm.value as any));
  }
  
  saveBilling() {
    if (this.billingForm.invalid) return;
    this.saveSection('Facturation', 'billing', this.billingForm.value, this.settingsService.updateBilling(this.billingForm.value as any));
  }
  
  saveReminders() {
    if (this.remindersForm.invalid) return;
    this.saveSection('Relances & Impayés', 'reminders', this.remindersForm.value, this.settingsService.updateReminders(this.remindersForm.value as any));
  }
  
  saveGdpr() {
    if (this.gdprForm.invalid) return;
    this.saveSection('RGPD & Purge', 'gdpr', this.gdprForm.value, this.settingsService.updateGdpr(this.gdprForm.value as any));
  }
  
  publishGdprVersion() {
    if (this.gdprSummaryCtrl.invalid) return;
    
    this.confirmService.open({
      type: 'destructive',
      title: '⚠️ Publier une nouvelle version RGPD ?',
      message: 'Tous les utilisateurs devront re-consentir. Action irréversible.',
      confirmLabel: 'Publier',
      cancelLabel: 'Annuler',
      delayConfirmMs: 3000
    }).subscribe(confirmed => {
      if (!confirmed) return;
      this.settingsService.publishGdprVersion(this.gdprSummaryCtrl.value || '')
        .subscribe({
          next: () => {
            this.toastService.success('Version RGPD publiée', 'Tous les utilisateurs devront accepter à la prochaine connexion.');
            this.gdprSummaryCtrl.reset('');
          },
          error: () => {
            this.toastService.error('Erreur', 'Impossible de publier la nouvelle version.');
          }
        });
    });
  }
  
  testEmailConfig() {
    if (this.testEmailCtrl.invalid) return;
    this.settingsService.testEmail(this.testEmailCtrl.value || '')
      .subscribe({
        next: () => this.toastService.success('✅ Email de test envoyé', 'Vérifiez la boîte de réception.'),
        error: () => this.toastService.error('❌ Échec envoi email', 'Vérifiez la configuration Mailjet.')
      });
  }
}
