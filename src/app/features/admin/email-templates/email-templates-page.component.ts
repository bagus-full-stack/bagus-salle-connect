import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

export type EmailTemplateType = 'APPROVED' | 'REJECTED' | 'AUTO_REJECTED' | 'REMINDER_J1' | 'REMINDER_J7' | 'CHEQUE_VALIDATED';

export interface EmailTemplate {
  type: EmailTemplateType;
  label: string;
  subject: string;
  accentColor: string;
  isActive: boolean;
  lastModified: string;
}

@Component({
  selector: 'app-email-templates-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule],
  template: `
    <div class="min-h-screen bg-slate-50 p-6 md:p-8">
      <div class="max-w-7xl mx-auto space-y-8">
        
        <!-- HEADER -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl font-bold text-slate-900 font-sans tracking-tight">Templates Email</h1>
            <p class="text-slate-500 mt-1">Prévisualisation et gestion des e-mails automatiques</p>
          </div>
          <button 
            (click)="openTestModal()"
            class="inline-flex items-center justify-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors shadow-sm font-medium">
            <mat-icon class="text-sm">send</mat-icon>
            Envoyer un test
          </button>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          <!-- LEFT COLUMN: SELECTOR -->
          <div class="lg:col-span-4 space-y-4">
            <h2 class="text-sm font-semibold text-slate-700 uppercase tracking-wider mb-4">Sélection du modèle</h2>
            
            <div class="grid grid-cols-1 gap-3">
              @for (template of templates(); track template.type) {
                <div 
                  (click)="selectTemplate(template)"
                  class="p-4 rounded-xl border bg-white cursor-pointer transition-all duration-200 flex items-center justify-between gap-4"
                  [class.border-amber-500]="selectedTemplate()?.type === template.type"
                  [class.ring-2]="selectedTemplate()?.type === template.type"
                  [class.ring-amber-500]="selectedTemplate()?.type === template.type"
                  [class.ring-opacity-20]="selectedTemplate()?.type === template.type"
                  [class.border-slate-200]="selectedTemplate()?.type !== template.type"
                  [class.hover:border-slate-300]="selectedTemplate()?.type !== template.type">
                  
                  <div class="flex items-center gap-3 min-w-0">
                    <div class="w-3 h-3 rounded-full flex-shrink-0" [ngClass]="template.accentColor"></div>
                    <div class="min-w-0">
                      <h3 class="text-sm font-medium text-slate-900 truncate">{{ template.label }}</h3>
                      <p class="text-xs text-slate-500 mt-0.5 truncate">{{ template.subject }}</p>
                    </div>
                  </div>
                  
                  <label class="relative inline-flex items-center cursor-pointer flex-shrink-0" (click)="$event.stopPropagation()">
                    <input type="checkbox" class="sr-only peer" [checked]="template.isActive" (change)="toggleTemplateActive(template)">
                    <div class="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500"></div>
                  </label>
                </div>
              }
            </div>
          </div>

          <!-- RIGHT COLUMN: PREVIEW -->
          <div class="lg:col-span-8">
            <div class="bg-slate-200/50 rounded-2xl p-6 md:p-8 flex items-center justify-center min-h-[600px] border border-slate-200">
              
              @if (selectedTemplate(); as current) {
                <!-- A4 SIMULATION -->
                <div class="bg-white w-full max-w-2xl rounded-lg shadow-md overflow-hidden font-sans border border-slate-200 transition-all duration-300">
                  
                  <!-- EMAIL HEADER -->
                  <div class="h-2 w-full" [ngClass]="current.accentColor"></div>
                  
                  <div class="p-8">
                    <!-- LOGO PLACEHOLDER -->
                    <div class="w-32 h-10 bg-slate-100 rounded flex items-center justify-center mb-8">
                      <span class="text-slate-400 font-bold tracking-widest text-sm">LOGO</span>
                    </div>

                    <!-- EMAIL SUBJECT -->
                    <h2 class="text-2xl font-semibold text-slate-900 mb-6">{{ current.subject }}</h2>
                    
                    <!-- EMAIL BODY -->
                    <div class="space-y-4 text-slate-700 leading-relaxed">
                      <p>Bonjour <span class="bg-amber-100 text-amber-800 px-1.5 rounded text-sm font-mono">[Nom du Client]</span>,</p>
                      
                      @switch (current.type) {
                        @case ('APPROVED') {
                          <p>Votre réservation pour la salle <span class="bg-amber-100 text-amber-800 px-1.5 rounded text-sm font-mono">[Nom de la Salle]</span> a été approuvée.</p>
                          <div class="bg-slate-50 p-4 rounded-lg border border-slate-100 my-6 space-y-2">
                            <div class="flex justify-between">
                              <span class="text-slate-500">Date</span>
                              <span class="font-medium text-slate-900 bg-amber-100 px-1.5 rounded text-sm font-mono">[Date]</span>
                            </div>
                            <div class="flex justify-between">
                              <span class="text-slate-500">Heure</span>
                              <span class="font-medium text-slate-900 bg-amber-100 px-1.5 rounded text-sm font-mono">[Heure Début] - [Heure Fin]</span>
                            </div>
                          </div>
                          <p>Veuillez trouver les informations d'accès dans votre espace.</p>
                        }
                        @case ('REJECTED') {
                          <p>Malheureusement, nous n'avons pas pu valider votre demande de réservation pour la salle <span class="bg-amber-100 text-amber-800 px-1.5 rounded text-sm font-mono">[Nom de la Salle]</span>.</p>
                          <div class="bg-red-50 text-red-800 p-4 rounded-lg my-6">
                            <strong>Motif :</strong> <span class="bg-red-200/50 px-1.5 rounded text-sm font-mono">[Motif de refus]</span>
                          </div>
                          <p>Nous vous invitons à choisir un autre créneau.</p>
                        }
                        @case ('AUTO_REJECTED') {
                          <p>Votre demande pour la salle <span class="bg-amber-100 text-amber-800 px-1.5 rounded text-sm font-mono">[Nom de la Salle]</span> a été annulée automatiquement car nous n'avons pas reçu votre paiement à temps.</p>
                          <p>Le créneau a été libéré. Vous pouvez effectuer une nouvelle demande.</p>
                        }
                        @case ('REMINDER_J1') {
                          <p>Ceci est un rappel. Votre événement dans la salle <span class="bg-amber-100 text-amber-800 px-1.5 rounded text-sm font-mono">[Nom de la Salle]</span> a lieu demain.</p>
                          <p>N'oubliez pas d'apporter votre pièce d'identité et de vous présenter à l'accueil 15 minutes avant le début du créneau (<span class="bg-amber-100 text-amber-800 px-1.5 rounded text-sm font-mono">[Heure Début]</span>).</p>
                        }
                        @case ('REMINDER_J7') {
                          <p>Votre événement est prévu dans une semaine !</p>
                          <p>Avez-vous pensé à finaliser les détails logistiques ? Vous pouvez modifier les options de votre réservation depuis votre espace jusqu'à 72h avant l'événement.</p>
                        }
                        @case ('CHEQUE_VALIDATED') {
                          <p>Nous vous confirmons la réception et l'encaissement de votre chèque d'un montant de <span class="bg-amber-100 text-amber-800 px-1.5 rounded text-sm font-mono">[Montant]</span> XOF.</p>
                          <p>Votre réservation est désormais totalement confirmée. Merci de votre confiance.</p>
                        }
                      }
                    </div>

                    <!-- ACTION BUTTON -->
                    <div class="mt-8 pt-8 border-t border-slate-100">
                      <button class="px-6 py-3 rounded-lg text-white font-medium w-full md:w-auto text-center" [ngClass]="current.accentColor.replace('bg-', 'bg-').replace('500', '600')">
                        @if (current.type === 'REJECTED' || current.type === 'AUTO_REJECTED') {
                          Faire une nouvelle demande
                        } @else {
                          Accéder à ma réservation
                        }
                      </button>
                    </div>
                    
                    <!-- FOOTER -->
                    <div class="mt-8 text-center text-xs text-slate-400">
                      <p>Ceci est un e-mail automatique, merci de ne pas y répondre.</p>
                      <p class="mt-1">Dernière modification : {{ current.lastModified }}</p>
                    </div>
                  </div>
                </div>
              } @else {
                <div class="text-center text-slate-400 flex flex-col items-center">
                  <mat-icon class="text-4xl mb-4 opacity-50">mark_email_read</mat-icon>
                  <p>Sélectionnez un modèle pour le prévisualiser</p>
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- TEST MODAL -->
    @if (isTestModalOpen()) {
      <div class="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <div class="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl" (click)="$event.stopPropagation()">
          <div class="flex justify-between items-center mb-6">
            <h3 class="text-lg font-bold text-slate-900">Envoyer un test</h3>
            <button (click)="closeTestModal()" class="text-slate-400 hover:text-slate-600">
              <mat-icon>close</mat-icon>
            </button>
          </div>
          
          <form [formGroup]="testForm" (ngSubmit)="sendTestEmail()" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Modèle à tester</label>
              <input type="text" [value]="selectedTemplate()?.label || 'Aucun modèle sélectionné'" disabled class="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-500 font-medium">
            </div>
            
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Adresse e-mail cible</label>
              <input type="email" formControlName="email" placeholder="admin@example.com" class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all">
              @if (testForm.get('email')?.invalid && testForm.get('email')?.touched) {
                <p class="text-red-500 text-xs mt-1">Adresse e-mail invalide.</p>
              }
            </div>
            
            <div class="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button type="button" (click)="closeTestModal()" class="px-4 py-2 text-slate-600 hover:text-slate-900 font-medium transition-colors">
                Annuler
              </button>
              <button type="submit" [disabled]="testForm.invalid || isSendingTest()" class="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2 font-medium">
                @if (isSendingTest()) {
                  <mat-icon class="animate-spin text-sm">sync</mat-icon>
                  Envoi...
                } @else {
                  Générer le test
                }
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `
})
export class EmailTemplatesPageComponent {
  private fb = new FormBuilder();

  templates = signal<EmailTemplate[]>([
    { type: 'APPROVED', label: 'Réservation validée', subject: 'Confirmation de votre réservation', accentColor: 'bg-emerald-500', isActive: true, lastModified: '12 Mars 2024' },
    { type: 'REJECTED', label: 'Réservation refusée', subject: 'Mise à jour de votre demande', accentColor: 'bg-red-500', isActive: true, lastModified: '10 Mars 2024' },
    { type: 'AUTO_REJECTED', label: 'Annulation automatique (délai)', subject: 'Annulation de votre demande - Délai dépassé', accentColor: 'bg-orange-500', isActive: true, lastModified: '05 Jan 2024' },
    { type: 'CHEQUE_VALIDATED', label: 'Paiement par chèque validé', subject: 'Confirmation de réception de votre paiement', accentColor: 'bg-blue-500', isActive: true, lastModified: '22 Fév 2024' },
    { type: 'REMINDER_J7', label: 'Rappel J-7', subject: 'Votre événement approche (J-7)', accentColor: 'bg-indigo-500', isActive: true, lastModified: '15 Déc 2023' },
    { type: 'REMINDER_J1', label: 'Rappel J-1', subject: 'Préparez votre événement de demain', accentColor: 'bg-violet-500', isActive: true, lastModified: '15 Déc 2023' },
  ]);

  selectedTemplate = signal<EmailTemplate | null>(this.templates()[0]);
  
  isTestModalOpen = signal(false);
  isSendingTest = signal(false);

  testForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]]
  });

  selectTemplate(template: EmailTemplate) {
    this.selectedTemplate.set(template);
  }

  toggleTemplateActive(template: EmailTemplate) {
    this.templates.update(list => list.map(t => {
      if (t.type === template.type) {
        return { ...t, isActive: !t.isActive };
      }
      return t;
    }));
    
    // Update selected template if it's the one being toggled
    if (this.selectedTemplate()?.type === template.type) {
      this.selectedTemplate.set({ ...template, isActive: !template.isActive });
    }
  }

  openTestModal() {
    if (this.selectedTemplate()) {
      this.isTestModalOpen.set(true);
      this.testForm.reset();
    }
  }

  closeTestModal() {
    this.isTestModalOpen.set(false);
  }

  sendTestEmail() {
    if (this.testForm.valid) {
      this.isSendingTest.set(true);
      // Simuler l'envoi
      setTimeout(() => {
        this.isSendingTest.set(false);
        this.closeTestModal();
        // In a real app, we would show a toast notification here
      }, 1000);
    }
  }
}
