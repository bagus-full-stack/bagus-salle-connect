import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

type ResetStep = 'FORM' | 'SUCCESS' | 'EXPIRED';

interface PasswordCriteria {
  minLength: boolean;
  uppercase: boolean;
  digit: boolean;
  special: boolean;
}

export function passwordCriteriaValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (!value) return null;

    const hasMinLength = value.length >= 8;
    const hasUpperCase = /[A-Z]/.test(value);
    const hasNumeric = /[0-9]/.test(value);
    const hasSpecial = /[!@#$%^&*]/.test(value);

    const valid = hasMinLength && hasUpperCase && hasNumeric && hasSpecial;
    if (!valid) {
      return { passwordCriteria: true };
    }
    return null;
  };
}

export function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password');
  const confirmPassword = control.get('confirmPassword');

  if (password && confirmPassword && password.value !== confirmPassword.value) {
    return { passwordMismatch: true };
  }
  return null;
}

@Component({
  selector: 'app-reset-password-page',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen flex">
      <!-- Côté gauche : Image/Branding (Identique login) -->
      <div class="hidden lg:flex lg:w-1/2 bg-[#1E2A3A] text-white p-12 flex-col justify-between relative overflow-hidden">
        <div class="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2069&auto=format&fit=crop')] bg-cover bg-center opacity-20 mix-blend-overlay"></div>
        <div class="absolute inset-0 bg-gradient-to-t from-[#1E2A3A] via-[#1E2A3A]/80 to-transparent"></div>
        
        <div class="relative z-10 flex items-center gap-3">
          <div class="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center shadow-lg">
            <span class="material-icons text-white">meeting_room</span>
          </div>
          <span class="text-2xl font-bold font-display tracking-tight">WorkSpace Pro</span>
        </div>

        <div class="relative z-10 max-w-lg mt-auto">
          <h1 class="text-4xl md:text-5xl font-bold font-display leading-tight mb-6">
            Espaces de travail premium pour professionnels exigeants.
          </h1>
          <p class="text-gray-300 text-lg leading-relaxed">
            Réservez vos salles de réunion, bureaux privés et espaces événementiels en quelques clics.
          </p>
        </div>
      </div>

      <!-- Côté droit : Formulaire / État -->
      <div class="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white relative">
        <div class="w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          @if (isCheckingToken()) {
            <div class="flex flex-col items-center justify-center py-12">
              <span class="material-icons animate-spin text-amber-500 text-4xl mb-4">refresh</span>
              <p class="text-gray-500">Vérification du lien...</p>
            </div>
          } @else {
            @if (step() === 'FORM') {
              <div class="mb-8">
                <h2 class="text-3xl font-bold font-display text-gray-900 mb-2 tracking-tight">Nouveau mot de passe</h2>
                <p class="text-gray-500 text-sm">
                  Créez un nouveau mot de passe fort pour sécuriser votre compte.
                </p>
              </div>

              <form [formGroup]="resetForm" (ngSubmit)="onSubmit()" class="space-y-6">
                <!-- Mot de passe -->
                <div>
                  <label for="password" class="block text-sm font-bold text-gray-700 mb-1.5">Mot de passe</label>
                  <div class="relative">
                    <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span class="material-icons text-gray-400 text-[20px]">lock</span>
                    </div>
                    <input 
                      [type]="showPassword() ? 'text' : 'password'" 
                      id="password" 
                      formControlName="password"
                      class="block w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 sm:text-sm transition-colors bg-gray-50/50 focus:bg-white" 
                      placeholder="••••••••"
                    >
                    <button 
                      type="button"
                      (click)="togglePasswordVisibility()"
                      class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none">
                      <span class="material-icons text-[20px]">{{ showPassword() ? 'visibility_off' : 'visibility' }}</span>
                    </button>
                  </div>
                  
                  <!-- Strength Bar -->
                  <div class="mt-3">
                    <div class="flex gap-1 mb-1">
                      <div class="flex-1 h-1.5 rounded-full transition-colors duration-300" [ngClass]="strengthScore() >= 1 ? strengthColor() : 'bg-gray-200'"></div>
                      <div class="flex-1 h-1.5 rounded-full transition-colors duration-300" [ngClass]="strengthScore() >= 2 ? strengthColor() : 'bg-gray-200'"></div>
                      <div class="flex-1 h-1.5 rounded-full transition-colors duration-300" [ngClass]="strengthScore() >= 3 ? strengthColor() : 'bg-gray-200'"></div>
                      <div class="flex-1 h-1.5 rounded-full transition-colors duration-300" [ngClass]="strengthScore() >= 4 ? strengthColor() : 'bg-gray-200'"></div>
                    </div>
                    <div class="text-xs font-medium text-right transition-colors duration-300" [ngClass]="strengthTextColor()">
                      {{ strengthLabel() }}
                    </div>
                  </div>

                  <!-- Criteria Checklist -->
                  <div class="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-100 space-y-2 text-sm">
                    <div class="flex items-center gap-2 transition-colors duration-300" [class.text-green-600]="criteria().minLength" [class.text-gray-500]="!criteria().minLength">
                      <span class="material-icons text-[18px]">{{ criteria().minLength ? 'check_circle' : 'radio_button_unchecked' }}</span>
                      <span>Au moins 8 caractères</span>
                    </div>
                    <div class="flex items-center gap-2 transition-colors duration-300" [class.text-green-600]="criteria().uppercase" [class.text-gray-500]="!criteria().uppercase">
                      <span class="material-icons text-[18px]">{{ criteria().uppercase ? 'check_circle' : 'radio_button_unchecked' }}</span>
                      <span>Une lettre majuscule</span>
                    </div>
                    <div class="flex items-center gap-2 transition-colors duration-300" [class.text-green-600]="criteria().digit" [class.text-gray-500]="!criteria().digit">
                      <span class="material-icons text-[18px]">{{ criteria().digit ? 'check_circle' : 'radio_button_unchecked' }}</span>
                      <span>Un chiffre</span>
                    </div>
                    <div class="flex items-center gap-2 transition-colors duration-300" [class.text-green-600]="criteria().special" [class.text-gray-500]="!criteria().special">
                      <span class="material-icons text-[18px]">{{ criteria().special ? 'check_circle' : 'radio_button_unchecked' }}</span>
                      <span>Un caractère spécial (!@#$%^&*)</span>
                    </div>
                  </div>
                </div>

                <!-- Confirmer le mot de passe -->
                <div>
                  <label for="confirmPassword" class="block text-sm font-bold text-gray-700 mb-1.5">Confirmer le mot de passe</label>
                  <div class="relative">
                    <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span class="material-icons text-gray-400 text-[20px]">lock_outline</span>
                    </div>
                    <input 
                      [type]="showPassword() ? 'text' : 'password'" 
                      id="confirmPassword" 
                      formControlName="confirmPassword"
                      class="block w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 sm:text-sm transition-colors bg-gray-50/50 focus:bg-white" 
                      placeholder="••••••••"
                      [class.border-red-300]="resetForm.hasError('passwordMismatch') && resetForm.get('confirmPassword')?.touched"
                      [class.focus:border-red-500]="resetForm.hasError('passwordMismatch') && resetForm.get('confirmPassword')?.touched"
                      [class.focus:ring-red-500]="resetForm.hasError('passwordMismatch') && resetForm.get('confirmPassword')?.touched"
                    >
                    @if (resetForm.get('confirmPassword')?.value && !resetForm.hasError('passwordMismatch')) {
                      <div class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                        <span class="material-icons text-green-500 text-[20px]">check_circle</span>
                      </div>
                    }
                  </div>
                  @if (resetForm.hasError('passwordMismatch') && resetForm.get('confirmPassword')?.touched) {
                    <p class="mt-1.5 text-sm text-red-500 flex items-center gap-1">
                      <span class="material-icons text-[16px]">error</span>
                      Les mots de passe ne correspondent pas.
                    </p>
                  }
                </div>

                <button 
                  type="submit" 
                  [disabled]="resetForm.invalid || !allCriteriaMet() || isLoading()"
                  class="w-full flex justify-center items-center py-2.5 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-amber-500 hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-2">
                  @if (isLoading()) {
                    <span class="material-icons animate-spin text-[20px] mr-2">refresh</span>
                    Réinitialisation...
                  } @else {
                    Réinitialiser le mot de passe
                  }
                </button>
              </form>

            } @else if (step() === 'SUCCESS') {
              <div class="text-center">
                <div class="mx-auto w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mb-6">
                  <span class="material-icons text-emerald-500 text-3xl">check_circle</span>
                </div>
                
                <h2 class="text-3xl font-bold font-display text-gray-900 mb-3 tracking-tight">Mot de passe mis à jour</h2>
                <p class="text-gray-500 mb-8">
                  Votre mot de passe a été réinitialisé avec succès. Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.
                </p>

                <a 
                  routerLink="/auth/login"
                  class="w-full flex justify-center items-center py-2.5 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-amber-500 hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-colors">
                  Se connecter
                </a>
              </div>

            } @else if (step() === 'EXPIRED') {
              <div class="text-center">
                <div class="mx-auto w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-6">
                  <span class="material-icons text-red-500 text-3xl">history</span>
                </div>
                
                <h2 class="text-3xl font-bold font-display text-gray-900 mb-3 tracking-tight">Lien expiré ou invalide</h2>
                <p class="text-gray-500 mb-8">
                  Ce lien de réinitialisation n'est plus valide ou a déjà été utilisé. Veuillez faire une nouvelle demande.
                </p>

                <a 
                  routerLink="/auth/forgot-password"
                  class="w-full flex justify-center items-center py-2.5 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-amber-500 hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-colors">
                  Demander un nouveau lien
                </a>
                
                <a routerLink="/auth/login" class="inline-block mt-4 text-sm font-bold text-gray-600 hover:text-gray-900 transition-colors">
                  Retour à la connexion
                </a>
              </div>
            }
          }
        </div>
      </div>
    </div>
  `
})
export class ResetPasswordPageComponent implements OnInit {
  route = inject(ActivatedRoute);
  router = inject(Router);
  authService = inject(AuthService);
  fb = inject(FormBuilder);

  step = signal<ResetStep>('FORM');
  isLoading = signal(false);
  isCheckingToken = signal(true);
  showPassword = signal(false);

  resetForm = this.fb.group({
    password: ['', [Validators.required, passwordCriteriaValidator()]],
    confirmPassword: ['']
  }, { validators: passwordMatchValidator });

  token: string | null = null;

  criteria = computed<PasswordCriteria>(() => {
    const pwd = this.resetForm.get('password')?.value || '';
    return {
      minLength: pwd.length >= 8,
      uppercase: /[A-Z]/.test(pwd),
      digit: /[0-9]/.test(pwd),
      special: /[!@#$%^&*]/.test(pwd)
    };
  });

  allCriteriaMet = computed(() => {
    const c = this.criteria();
    return c.minLength && c.uppercase && c.digit && c.special;
  });

  strengthScore = computed(() => {
    const pwd = this.resetForm.get('password')?.value || '';
    if (!pwd) return 0;
    
    let score = 0;
    const c = this.criteria();
    if (pwd.length >= 8) score++;
    if (pwd.length >= 12) score++; // bonus for length
    if (c.uppercase) score++;
    if (c.digit) score++;
    if (c.special) score++;
    
    return Math.min(4, Math.max(0, Math.floor(score * 4 / 5)));
  });

  strengthColor = computed(() => {
    const score = this.strengthScore();
    if (score <= 1) return 'bg-red-500';
    if (score === 2) return 'bg-orange-500';
    if (score === 3) return 'bg-amber-500';
    return 'bg-green-500';
  });

  strengthTextColor = computed(() => {
    const score = this.strengthScore();
    if (score === 0) return 'text-gray-400';
    if (score <= 1) return 'text-red-600';
    if (score === 2) return 'text-orange-600';
    if (score === 3) return 'text-amber-600';
    return 'text-green-600';
  });

  strengthLabel = computed(() => {
    const score = this.strengthScore();
    if (score === 0) return '';
    if (score <= 1) return 'Très faible';
    if (score === 2) return 'Faible';
    if (score === 3) return 'Moyen';
    return 'Fort ✅';
  });

  ngOnInit() {
    this.token = this.route.snapshot.queryParams['token'];
    
    if (!this.token) {
      this.isCheckingToken.set(false);
      this.step.set('EXPIRED');
      return;
    }

    this.authService.validateResetToken(this.token).subscribe({
      next: () => {
        this.isCheckingToken.set(false);
        this.step.set('FORM');
      },
      error: () => {
        this.isCheckingToken.set(false);
        this.step.set('EXPIRED');
      }
    });
    
    // Update computed values on form change
    this.resetForm.get('password')?.valueChanges.subscribe(() => {
      // Trigger computed updates by mutating a dummy signal or just let Angular handle it
      // Angular signals reactivity handles it via the template binding.
    });
  }

  togglePasswordVisibility() {
    this.showPassword.update(s => !s);
  }

  onSubmit() {
    if (this.resetForm.invalid || !this.allCriteriaMet() || !this.token) return;

    this.isLoading.set(true);
    
    this.authService.resetPassword(this.token, this.resetForm.value.password!).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.step.set('SUCCESS');
      },
      error: () => {
        this.isLoading.set(false);
        // Can be handled more granularly
      }
    });
  }
}
