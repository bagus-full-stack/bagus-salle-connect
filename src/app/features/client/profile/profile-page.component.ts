import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators, FormGroup } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { UserService, UserProfile, GdprRequest } from '../../../core/services/user.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="max-w-2xl mx-auto space-y-6">
      
      <!-- Loader global -->
      @if (isLoading()) {
        <div class="animate-pulse space-y-6">
          <div class="h-64 bg-gray-200 rounded-xl"></div>
          <div class="h-48 bg-gray-200 rounded-xl"></div>
          <div class="h-64 bg-gray-200 rounded-xl"></div>
        </div>
      } @else if (profile()) {

        <!-- SECTION PROFIL -->
        <div class="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          
          <!-- Header Profil -->
          <div class="p-6 border-b border-gray-100 flex items-center gap-4">
            <div class="w-16 h-16 rounded-full bg-amber-500 text-white flex items-center justify-center text-xl font-bold">
              {{ profile()!.firstName.charAt(0) }}{{ profile()!.lastName.charAt(0) }}
            </div>
            <div>
              <h2 class="text-xl font-bold font-display text-gray-900">{{ profile()!.firstName }} {{ profile()!.lastName }}</h2>
              <p class="text-gray-500">{{ profile()!.email }}</p>
              <div class="mt-1 flex items-center gap-2">
                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-800">
                  {{ profile()!.accountType }}
                </span>
                <span class="text-xs text-gray-400">
                  Membre depuis {{ profile()!.memberSince | date:'MMMM yyyy' }}
                </span>
              </div>
            </div>
          </div>

          <div class="p-6">
            @if (!isEditing()) {
              <!-- MODE AFFICHAGE -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <p class="text-sm text-gray-500">Prénom</p>
                  <p class="font-medium text-gray-900">{{ profile()!.firstName }}</p>
                </div>
                <div>
                  <p class="text-sm text-gray-500">Nom</p>
                  <p class="font-medium text-gray-900">{{ profile()!.lastName }}</p>
                </div>
                <div>
                  <p class="text-sm text-gray-500">Email (Lecture seule)</p>
                  <p class="font-medium text-gray-900">{{ profile()!.email }}</p>
                </div>
                <div>
                  <p class="text-sm text-gray-500">Téléphone</p>
                  <p class="font-medium text-gray-900">{{ profile()!.phone }}</p>
                </div>
                
                @if (profile()!.accountType === 'PROFESSIONNEL') {
                  <div>
                    <p class="text-sm text-gray-500">IFU</p>
                    <p class="font-medium text-gray-900">{{ profile()!.ifu || 'Non renseigné' }}</p>
                  </div>
                  <div>
                    <p class="text-sm text-gray-500">RCCM</p>
                    <p class="font-medium text-gray-900">{{ profile()!.rccm || 'Non renseigné' }}</p>
                  </div>
                  <div class="col-span-full">
                    <p class="text-xs text-amber-600 bg-amber-50 p-2 rounded inline-block">
                      Pour modifier vos informations professionnelles (IFU, RCCM), veuillez contacter un administrateur.
                    </p>
                  </div>
                }
              </div>

              <div class="mt-6 flex justify-end">
                <button (click)="startEditing()" class="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                  <span class="material-icons text-[18px]">edit</span>
                  Modifier
                </button>
              </div>
            } @else {
              <!-- MODE ÉDITION -->
              <form [formGroup]="profileForm" (ngSubmit)="onSaveProfile()">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
                    <input type="text" formControlName="firstName" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500">
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Nom</label>
                    <input type="text" formControlName="lastName" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500">
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input type="email" [value]="profile()!.email" disabled class="w-full px-4 py-2 border border-gray-200 bg-gray-50 text-gray-500 rounded-lg">
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
                    <input type="tel" formControlName="phone" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500">
                  </div>
                </div>

                <div class="mt-6 flex justify-end gap-3">
                  <button type="button" (click)="isEditing.set(false)" class="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                    Annuler
                  </button>
                  <button type="submit" [disabled]="profileForm.invalid || isSavingProfile()" class="px-4 py-2 bg-amber-500 text-slate-900 rounded-lg text-sm font-bold shadow-sm hover:bg-amber-400 focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 transition-colors disabled:opacity-50 flex items-center gap-2">
                    @if (isSavingProfile()) {
                      <span class="material-icons animate-spin text-[18px]">refresh</span>
                    }
                    Enregistrer
                  </button>
                </div>
              </form>
            }
          </div>
        </div>

        <!-- SECTION SÉCURITÉ -->
        <div class="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h3 class="text-lg font-bold text-gray-900 mb-4">Sécurité</h3>
          
          @if (!isChangingPassword()) {
            <div class="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <div>
                <p class="font-medium text-gray-900">Mot de passe</p>
                <p class="text-sm text-gray-500">Dernière modification il y a 3 mois</p>
              </div>
              <button (click)="isChangingPassword.set(true)" class="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors self-start sm:self-auto">
                Changer mon mot de passe
              </button>
            </div>
          } @else {
            <form [formGroup]="passwordForm" (ngSubmit)="onUpdatePassword()" class="space-y-4 max-w-md">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Mot de passe actuel</label>
                <input type="password" formControlName="currentPassword" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500">
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Nouveau mot de passe</label>
                <input type="password" formControlName="newPassword" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500">
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Confirmer le nouveau mot de passe</label>
                <input type="password" formControlName="confirmPassword" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500">
              </div>
              
              <!-- Validation en direct simple -->
              @if (passwordForm.get('newPassword')?.value !== passwordForm.get('confirmPassword')?.value && passwordForm.get('confirmPassword')?.touched) {
                <p class="text-sm text-red-600">Les mots de passe ne correspondent pas.</p>
              }

              <div class="flex gap-3 pt-2">
                <button type="submit" [disabled]="passwordForm.invalid || isUpdatingPassword()" class="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-bold shadow-sm hover:bg-slate-800 transition-colors disabled:opacity-50 flex items-center gap-2">
                  @if (isUpdatingPassword()) {
                    <span class="material-icons animate-spin text-[18px]">refresh</span>
                  }
                  Mettre à jour
                </button>
                <button type="button" (click)="isChangingPassword.set(false)" class="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                  Annuler
                </button>
              </div>
            </form>
          }
        </div>

        <!-- SECTION RGPD -->
        <div class="bg-white rounded-xl border border-gray-200 border-l-4 border-l-blue-500 shadow-sm p-6 relative">
          <h3 class="text-lg font-bold text-gray-900 mb-4">Mes données personnelles (RGPD)</h3>
          
          <div class="bg-blue-50 rounded-lg p-4 mb-6">
            <p class="text-sm text-blue-800">
              Conformément au RGPD, vous disposez de droits d'accès, de portabilité et d'effacement sur vos données.
            </p>
          </div>
          
          <div class="mb-6">
            <h4 class="text-sm font-bold text-gray-900 mb-2">Consentement</h4>
            <p class="text-sm text-gray-600">
              Consentement RGPD : le {{ profile()!.gdprConsentAt | date:'dd MMM yyyy à HH:mm' }} 
              (Version {{ profile()!.gdprConsentVersion }})
            </p>
          </div>

          <div class="mb-6">
            <h4 class="text-sm font-bold text-gray-900 mb-2">Historique des demandes</h4>
            @if (gdprRequests().length > 0) {
              <div class="overflow-x-auto">
                <table class="min-w-full divide-y divide-gray-200 text-sm">
                  <thead>
                    <tr class="text-left text-gray-500">
                      <th class="py-2 font-medium">Type</th>
                      <th class="py-2 font-medium">Date</th>
                      <th class="py-2 font-medium">Statut</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-gray-100">
                    @for (req of gdprRequests(); track req.id) {
                      <tr>
                        <td class="py-2 text-gray-900 font-medium">{{ req.type === 'EXPORT' ? 'Export' : 'Suppression' }}</td>
                        <td class="py-2 text-gray-500">{{ req.createdAt | date:'dd/MM/yyyy' }}</td>
                        <td class="py-2">
                           <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                             {{ req.status }}
                           </span>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            } @else {
              <p class="text-sm text-gray-500 italic">Aucune demande RGPD enregistrée.</p>
            }
          </div>

          <div class="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-100">
            <button (click)="openGdprModal('EXPORT')" class="flex items-center justify-center gap-2 px-4 py-2 border border-blue-200 text-blue-700 bg-blue-50 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors">
              <span class="material-icons text-[18px]">download</span>
              Exporter mes données
            </button>
            <button (click)="openGdprModal('DELETE')" class="flex items-center justify-center gap-2 px-4 py-2 border border-red-200 text-red-700 bg-red-50 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors">
              <span class="material-icons text-[18px]">delete_forever</span>
              Supprimer mon compte
            </button>
          </div>
        </div>

      }

      <!-- MODAL RGPD -->
      @if (showGdprModal()) {
        <div class="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div class="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 animate-in fade-in zoom-in-95 duration-200">
            
            @if (gdprModalType() === 'EXPORT') {
              <div class="flex items-center gap-3 mb-4">
                <div class="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                  <span class="material-icons">download</span>
                </div>
                <h3 class="text-lg font-bold text-gray-900">Exporter mes données</h3>
              </div>
              <p class="text-gray-600 mb-6">
                Vous allez faire une demande d'export de toutes vos données personnelles (historique, factures, profil).
                Vous recevrez un email avec un lien de téléchargement sécurisé sous 30 jours maximum.
              </p>
              <div class="flex justify-end gap-3">
                <button (click)="showGdprModal.set(false)" class="px-4 py-2 text-gray-700 font-medium hover:bg-gray-100 rounded-lg transition-colors">Annuler</button>
                <button (click)="confirmGdprRequest()" [disabled]="isSubmittingGdpr()" class="px-4 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50">
                  @if (isSubmittingGdpr()) { <span class="material-icons animate-spin text-[18px]">refresh</span> }
                  Confirmer l'export
                </button>
              </div>
            } @else {
              <div class="flex items-center gap-3 mb-4">
                <div class="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
                  <span class="material-icons">warning</span>
                </div>
                <h3 class="text-lg font-bold text-red-600">Supprimer mon compte</h3>
              </div>
              
              <div class="space-y-4 mb-6">
                <p class="text-gray-600 font-medium">Cette action est définitive et irréversible.</p>
                
                <ul class="text-sm text-gray-600 space-y-2 list-disc pl-5">
                  <li>Votre profil et vos moyens de paiement seront effacés.</li>
                  <li>Vos réservations futures seront <strong class="text-red-600">annulées</strong>.</li>
                  <li>Vos factures seront conservées anonymement pour des raisons comptables légales.</li>
                </ul>

                <div class="bg-gray-50 border border-gray-200 rounded-lg p-4 mt-4">
                  <label class="block text-sm font-medium text-gray-700 mb-2">
                    Veuillez taper <strong>CONFIRMER</strong> pour valider :
                  </label>
                  <input 
                    type="text" 
                    [value]="deleteConfirmText()"
                    (input)="onDeleteConfirmInput($event)"
                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    placeholder="CONFIRMER">
                </div>
              </div>

              <div class="flex justify-end gap-3">
                <button (click)="showGdprModal.set(false)" class="px-4 py-2 text-gray-700 font-medium hover:bg-gray-100 rounded-lg transition-colors">Annuler</button>
                <button 
                  (click)="confirmGdprRequest()" 
                  [disabled]="!deleteConfirmValid() || isSubmittingGdpr()" 
                  class="px-4 py-2 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
                  @if (isSubmittingGdpr()) { <span class="material-icons animate-spin text-[18px]">refresh</span> }
                  Supprimer mon compte
                </button>
              </div>
            }
          </div>
        </div>
      }

    </div>
  `
})
export class ProfilePageComponent implements OnInit {
  userService = inject(UserService);
  toastService = inject(ToastService);
  fb = inject(FormBuilder);
  router = inject(Router);

  profile = signal<UserProfile | null>(null);
  gdprRequests = signal<GdprRequest[]>([]);
  
  isLoading = signal(true);
  isEditing = signal(false);
  isSavingProfile = signal(false);
  
  isChangingPassword = signal(false);
  isUpdatingPassword = signal(false);

  showGdprModal = signal(false);
  gdprModalType = signal<'EXPORT' | 'DELETE'>('EXPORT');
  isSubmittingGdpr = signal(false);
  deleteConfirmText = signal('');
  
  deleteConfirmValid = computed(() => this.deleteConfirmText() === 'CONFIRMER');

  profileForm: FormGroup = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    phone: ['', Validators.required]
  });

  passwordForm: FormGroup = this.fb.group({
    currentPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', Validators.required]
  });

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.isLoading.set(true);
    forkJoin({
      profile: this.userService.getProfile(),
      gdpr: this.userService.getGdprRequests()
    }).subscribe({
      next: (res) => {
        this.profile.set(res.profile);
        this.gdprRequests.set(res.gdpr);
        this.isLoading.set(false);
      },
      error: () => {
        this.toastService.error('Erreur', 'Impossible de charger le profil');
        this.isLoading.set(false);
      }
    });
  }

  startEditing() {
    const p = this.profile();
    if (p) {
      this.profileForm.patchValue({
        firstName: p.firstName,
        lastName: p.lastName,
        phone: p.phone
      });
      this.isEditing.set(true);
    }
  }

  onSaveProfile() {
    if (this.profileForm.invalid) return;
    
    this.isSavingProfile.set(true);
    this.userService.updateProfile(this.profileForm.value).subscribe({
      next: (updatedProfile) => {
        this.profile.set({ ...this.profile()!, ...updatedProfile });
        this.isEditing.set(false);
        this.isSavingProfile.set(false);
        this.toastService.success('Succès', 'Profil mis à jour');
      },
      error: () => {
        this.toastService.error('Erreur', 'Mise à jour impossible');
        this.isSavingProfile.set(false);
      }
    });
  }

  onUpdatePassword() {
    if (this.passwordForm.invalid) return;
    if (this.passwordForm.value.newPassword !== this.passwordForm.value.confirmPassword) return;

    this.isUpdatingPassword.set(true);
    // Simuler un appel API
    setTimeout(() => {
      this.toastService.success('Succès', 'Mot de passe mis à jour');
      this.isUpdatingPassword.set(false);
      this.isChangingPassword.set(false);
      this.passwordForm.reset();
    }, 1000);
  }

  openGdprModal(type: 'EXPORT' | 'DELETE') {
    this.gdprModalType.set(type);
    this.deleteConfirmText.set('');
    this.showGdprModal.set(true);
  }

  onDeleteConfirmInput(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.deleteConfirmText.set(value);
  }

  confirmGdprRequest() {
    const type = this.gdprModalType();
    if (type === 'DELETE' && !this.deleteConfirmValid()) return;

    this.isSubmittingGdpr.set(true);
    this.userService.submitGdprRequest(type).subscribe({
      next: () => {
        this.isSubmittingGdpr.set(false);
        this.showGdprModal.set(false);
        
        if (type === 'DELETE') {
          this.router.navigate(['/mon-espace/rgpd/confirmation'], { queryParams: { type: 'DELETE' } });
        } else {
          this.toastService.success('Demande enregistrée', 'Vous recevrez un email prochainement.');
          this.loadData(); // Rafraîchir historique
        }
      },
      error: () => {
        this.toastService.error('Erreur', 'Impossible de soumettre la demande');
        this.isSubmittingGdpr.set(false);
      }
    });
  }
}
