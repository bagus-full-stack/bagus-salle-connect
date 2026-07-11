import { Component, effect, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

type AccountType = 'PARTICULIER' | 'PROFESSIONNEL';

function passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirmPassword = group.get('confirmPassword')?.value;
  return password === confirmPassword ? null : { passwordMismatch: true };
}

function passwordStrengthValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value || '';
  if (!value) return null;

  const hasLength = value.length >= 8;
  const hasUpper = /[A-Z]/.test(value);
  const hasNumber = /[0-9]/.test(value);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(value);

  const isValid = hasLength && hasUpper && hasNumber && hasSpecial;
  return isValid ? null : { weakPassword: true };
}

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  template: `
    <div class="min-h-screen lg:grid lg:grid-cols-2">
      
      <!-- Côté Gauche (Image & Branding) -->
      <div class="hidden lg:flex flex-col bg-[#1E2A3A] text-white p-12 relative overflow-hidden">
        <!-- Abstract SVG -->
        <div class="absolute inset-0 pointer-events-none opacity-20">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="w-full h-full text-amber-500 fill-current">
            <polygon points="0,100 100,0 100,100" />
            <polygon points="0,0 50,0 0,50" class="text-white fill-current" />
          </svg>
        </div>

        <div class="relative z-10 flex-1 flex flex-col items-center justify-center text-center">
          <a routerLink="/" class="flex items-center gap-2 mb-8">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-12 h-12 text-amber-500">
              <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Z" />
            </svg>
            <span class="text-3xl font-bold font-display tracking-tight">SallesConnect</span>
          </a>
          <p class="text-2xl font-medium text-amber-400 mb-4 max-w-md">
            Gérez vos salles de conférence simplement
          </p>
          <p class="text-slate-300 max-w-md leading-relaxed">
            Trouvez et réservez l'espace idéal pour vos événements en quelques clics.
          </p>
        </div>

        <div class="relative z-10 mt-auto text-center">
          <span class="text-slate-400">Déjà un compte ? </span>
          <a routerLink="/auth/login" class="text-amber-500 font-medium hover:text-amber-400 transition-colors">
            Se connecter &rarr;
          </a>
        </div>
      </div>

      <!-- Côté Droit (Formulaire) -->
      <div class="flex items-center justify-center p-4 sm:p-8 overflow-y-auto bg-gray-50 h-screen lg:h-auto">
        <div class="w-full max-w-md bg-white rounded-2xl shadow-none lg:shadow-xl p-6 sm:p-8">
          
          <div class="mb-8 text-center lg:text-left">
            <h1 class="text-3xl font-bold font-display text-gray-900 mb-2">Créer votre compte</h1>
            <p class="text-gray-500">Accédez à la réservation de salles</p>
          </div>

          <!-- Type de compte toggle -->
          <div class="flex border border-gray-200 rounded-xl overflow-hidden mb-8 p-1 bg-gray-50">
            <button 
              type="button" 
              (click)="accountType.set('PARTICULIER')"
              class="flex-1 py-2 text-sm font-medium rounded-lg transition-colors"
              [ngClass]="accountType() === 'PARTICULIER' ? 'bg-[#1E2A3A] text-white shadow-sm' : 'bg-transparent text-gray-600 hover:bg-gray-100'">
              Particulier
            </button>
            <button 
              type="button" 
              (click)="accountType.set('PROFESSIONNEL')"
              class="flex-1 py-2 text-sm font-medium rounded-lg transition-colors"
              [ngClass]="accountType() === 'PROFESSIONNEL' ? 'bg-[#1E2A3A] text-white shadow-sm' : 'bg-transparent text-gray-600 hover:bg-gray-100'">
              Professionnel
            </button>
          </div>

          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="space-y-5">
            
            <div class="grid sm:grid-cols-2 gap-5">
              <!-- Prénom -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Prénom <span class="text-red-500">*</span></label>
                <input 
                  type="text" 
                  formControlName="firstName" 
                  class="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-shadow"
                  [ngClass]="{'border-red-300 ring-red-100 focus:ring-red-500 focus:border-red-500': f['firstName'].invalid && f['firstName'].touched}">
                @if (f['firstName'].invalid && f['firstName'].touched) {
                  <p class="text-xs text-red-500 mt-1">Le prénom est requis (min 2 caractères).</p>
                }
              </div>

              <!-- Nom -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Nom <span class="text-red-500">*</span></label>
                <input 
                  type="text" 
                  formControlName="lastName" 
                  class="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-shadow"
                  [ngClass]="{'border-red-300 ring-red-100 focus:ring-red-500 focus:border-red-500': f['lastName'].invalid && f['lastName'].touched}">
                @if (f['lastName'].invalid && f['lastName'].touched) {
                  <p class="text-xs text-red-500 mt-1">Le nom est requis.</p>
                }
              </div>
            </div>

            <!-- Email -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Email <span class="text-red-500">*</span></label>
              <input 
                type="email" 
                formControlName="email" 
                class="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-shadow"
                [ngClass]="{'border-red-300 ring-red-100 focus:ring-red-500 focus:border-red-500': f['email'].invalid && f['email'].touched}">
              @if (f['email'].invalid && f['email'].touched) {
                <p class="text-xs text-red-500 mt-1">
                  @if (f['email'].errors?.['required']) { L'email est requis. }
                  @if (f['email'].errors?.['email']) { Le format de l'email est invalide. }
                  @if (f['email'].errors?.['emailTaken']) { Cet email est déjà utilisé. }
                </p>
              }
            </div>

            <!-- Mot de passe -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Mot de passe <span class="text-red-500">*</span></label>
              <div class="relative">
                <input 
                  [type]="showPassword() ? 'text' : 'password'" 
                  formControlName="password" 
                  class="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-shadow pr-10"
                  [ngClass]="{'border-red-300 ring-red-100 focus:ring-red-500 focus:border-red-500': f['password'].invalid && f['password'].touched}">
                <button 
                  type="button" 
                  (click)="showPassword.update(v => !v)"
                  class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                  <span class="material-icons text-xl">{{ showPassword() ? 'visibility_off' : 'visibility' }}</span>
                </button>
              </div>
              
              <!-- Indicateur de force (live) -->
              <div class="flex gap-1 mt-2 mb-2">
                <div class="h-1 flex-1 rounded-full transition-colors duration-300" [ngClass]="strengthScore() >= 1 ? strengthColors[strengthScore()] : 'bg-gray-200'"></div>
                <div class="h-1 flex-1 rounded-full transition-colors duration-300" [ngClass]="strengthScore() >= 2 ? strengthColors[strengthScore()] : 'bg-gray-200'"></div>
                <div class="h-1 flex-1 rounded-full transition-colors duration-300" [ngClass]="strengthScore() >= 3 ? strengthColors[strengthScore()] : 'bg-gray-200'"></div>
                <div class="h-1 flex-1 rounded-full transition-colors duration-300" [ngClass]="strengthScore() >= 4 ? strengthColors[strengthScore()] : 'bg-gray-200'"></div>
              </div>
              
              <div class="flex justify-between items-center mb-2">
                <span class="text-xs font-medium" [ngClass]="strengthTextColors[strengthScore()]">
                  {{ strengthLabels[strengthScore()] }}
                </span>
              </div>

              <!-- Critères mot de passe -->
              <div class="grid grid-cols-2 gap-y-1 text-xs text-gray-500">
                <div class="flex items-center gap-1" [ngClass]="{'text-emerald-600': criteria().hasLength}">
                  <span class="material-icons text-[14px]">{{ criteria().hasLength ? 'check_circle' : 'radio_button_unchecked' }}</span> 8 caractères
                </div>
                <div class="flex items-center gap-1" [ngClass]="{'text-emerald-600': criteria().hasUpper}">
                  <span class="material-icons text-[14px]">{{ criteria().hasUpper ? 'check_circle' : 'radio_button_unchecked' }}</span> 1 majuscule
                </div>
                <div class="flex items-center gap-1" [ngClass]="{'text-emerald-600': criteria().hasNumber}">
                  <span class="material-icons text-[14px]">{{ criteria().hasNumber ? 'check_circle' : 'radio_button_unchecked' }}</span> 1 chiffre
                </div>
                <div class="flex items-center gap-1" [ngClass]="{'text-emerald-600': criteria().hasSpecial}">
                  <span class="material-icons text-[14px]">{{ criteria().hasSpecial ? 'check_circle' : 'radio_button_unchecked' }}</span> 1 caractère spécial
                </div>
              </div>

              @if (f['password'].invalid && f['password'].touched && !f['password'].errors?.['weakPassword']) {
                <p class="text-xs text-red-500 mt-2">Le mot de passe est requis.</p>
              }
            </div>

            <!-- Confirmer mot de passe -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Confirmer mot de passe <span class="text-red-500">*</span></label>
              <div class="relative">
                <input 
                  [type]="showConfirmPassword() ? 'text' : 'password'" 
                  formControlName="confirmPassword" 
                  class="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-shadow pr-10"
                  [ngClass]="{'border-red-300 ring-red-100 focus:ring-red-500 focus:border-red-500': (f['confirmPassword'].invalid || registerForm.errors?.['passwordMismatch']) && f['confirmPassword'].touched}">
                <button 
                  type="button" 
                  (click)="showConfirmPassword.update(v => !v)"
                  class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                  <span class="material-icons text-xl">{{ showConfirmPassword() ? 'visibility_off' : 'visibility' }}</span>
                </button>
              </div>
              @if ((f['confirmPassword'].invalid || registerForm.errors?.['passwordMismatch']) && f['confirmPassword'].touched) {
                <p class="text-xs text-red-500 mt-1">
                  @if (f['confirmPassword'].errors?.['required']) { La confirmation est requise. }
                  @else if (registerForm.errors?.['passwordMismatch']) { Les mots de passe ne correspondent pas. }
                </p>
              }
            </div>

            <!-- Section PRO (animée) -->
            @if (accountType() === 'PROFESSIONNEL') {
              <div class="border-l-4 border-amber-500 pl-4 bg-amber-50/50 rounded-r-xl p-4 space-y-4 transition-all duration-300 animate-in fade-in slide-in-from-top-4">
                <h3 class="font-semibold text-gray-900 text-sm">Informations de l'entreprise</h3>
                
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">IFU <span class="text-red-500">*</span></label>
                  <input 
                    type="text" 
                    formControlName="ifu" 
                    placeholder="ex: BF0000000000"
                    class="w-full px-4 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-shadow"
                    [ngClass]="{'border-red-300 ring-red-100': f['ifu'].invalid && f['ifu'].touched}">
                  @if (f['ifu'].invalid && f['ifu'].touched) {
                    <p class="text-xs text-red-500 mt-1">L'IFU est requis pour les professionnels.</p>
                  }
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">RCCM <span class="text-red-500">*</span></label>
                  <input 
                    type="text" 
                    formControlName="rccm" 
                    placeholder="ex: BF-OUA-2024-B-00000"
                    class="w-full px-4 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-shadow"
                    [ngClass]="{'border-red-300 ring-red-100': f['rccm'].invalid && f['rccm'].touched}">
                  @if (f['rccm'].invalid && f['rccm'].touched) {
                    <p class="text-xs text-red-500 mt-1">Le RCCM est requis pour les professionnels.</p>
                  }
                </div>
              </div>
            }

            <!-- Consentement RGPD -->
            <div class="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3 transition-colors" [ngClass]="{'ring-2 ring-red-500 border-red-300': f['gdprConsent'].invalid && f['gdprConsent'].touched}">
              <div class="flex items-center h-5 mt-0.5">
                <input 
                  type="checkbox" 
                  formControlName="gdprConsent" 
                  class="w-5 h-5 text-blue-600 bg-white border-gray-300 rounded focus:ring-blue-500 cursor-pointer">
              </div>
              <div class="text-sm">
                <label class="font-medium text-slate-900 cursor-pointer">
                  J'accepte le traitement de mes données personnelles dans le cadre de la création de mon compte et de la gestion de mes réservations.
                </label>
                <a routerLink="/rgpd" class="text-blue-600 hover:text-blue-800 font-medium block mt-1 transition-colors">
                  Politique de confidentialité
                </a>
              </div>
            </div>

            <!-- Submit -->
            <button 
              type="submit" 
              [disabled]="registerForm.invalid || isLoading()"
              class="w-full flex justify-center items-center py-3.5 px-4 border border-transparent text-base font-bold rounded-xl text-slate-900 bg-amber-500 hover:bg-amber-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm mt-6">
              @if (isLoading()) {
                <span class="material-icons animate-spin mr-2">refresh</span>
                Création en cours...
              } @else {
                Créer mon compte
              }
            </button>
            
            <div class="text-center lg:hidden mt-6 pb-4">
              <span class="text-gray-500 text-sm">Déjà un compte ? </span>
              <a routerLink="/auth/login" class="text-amber-600 font-medium hover:text-amber-700 transition-colors text-sm">
                Se connecter
              </a>
            </div>

          </form>
        </div>
      </div>
    </div>
  `
})
export class RegisterPageComponent implements OnInit {
  fb = inject(FormBuilder);
  authService = inject(AuthService);
  toastService = inject(ToastService);
  router = inject(Router);

  accountType = signal<AccountType>('PARTICULIER');
  isLoading = signal(false);
  showPassword = signal(false);
  showConfirmPassword = signal(false);

  strengthColors = ['bg-gray-200', 'bg-red-500', 'bg-orange-500', 'bg-amber-400', 'bg-emerald-500'];
  strengthTextColors = ['text-gray-400', 'text-red-500', 'text-orange-500', 'text-amber-500', 'text-emerald-600'];
  strengthLabels = ['Mot de passe requis', 'Très faible', 'Faible', 'Bon', 'Fort'];

  registerForm = this.fb.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8), passwordStrengthValidator]],
    confirmPassword: ['', [Validators.required]],
    ifu: [''],
    rccm: [''],
    gdprConsent: [false, [Validators.requiredTrue]]
  }, { validators: passwordMatchValidator });

  get f() { return this.registerForm.controls; }

  // Signal pour suivre les critères du mdp
  passwordValue = signal('');
  
  criteria = computed(() => {
    const v = this.passwordValue();
    return {
      hasLength: v.length >= 8,
      hasUpper: /[A-Z]/.test(v),
      hasNumber: /[0-9]/.test(v),
      hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(v)
    };
  });

  strengthScore = computed(() => {
    const c = this.criteria();
    let score = 0;
    if (c.hasLength) score++;
    if (c.hasUpper) score++;
    if (c.hasNumber) score++;
    if (c.hasSpecial) score++;
    return score;
  });

  constructor() {
    // Écouter les changements du type de compte pour mettre à jour les validateurs PRO
    effect(() => {
      const type = this.accountType();
      const ifuControl = this.registerForm.get('ifu');
      const rccmControl = this.registerForm.get('rccm');

      if (type === 'PROFESSIONNEL') {
        ifuControl?.setValidators([Validators.required]);
        rccmControl?.setValidators([Validators.required]);
      } else {
        ifuControl?.clearValidators();
        rccmControl?.clearValidators();
      }
      ifuControl?.updateValueAndValidity();
      rccmControl?.updateValueAndValidity();
    });
  }

  ngOnInit() {
    this.registerForm.get('password')?.valueChanges.subscribe(val => {
      this.passwordValue.set(val || '');
    });
  }

  onSubmit() {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    const formValue = this.registerForm.getRawValue();
    
    const payload = {
      ...formValue,
      accountType: this.accountType()
    };

    this.authService.register(payload).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.toastService.success('Succès', 'Votre compte a été créé avec succès.');
        this.router.navigate(['/auth/verify-email'], { queryParams: { email: payload.email } });
      },
      error: (err: any) => {
        this.isLoading.set(false);
        if (err.status === 409) {
          this.registerForm.get('email')?.setErrors({ emailTaken: true });
          this.toastService.error('Erreur', 'Cet email est déjà utilisé.');
        } else {
          this.toastService.error('Erreur', 'Une erreur est survenue lors de la création du compte.');
        }
      }
    });
  }
}
