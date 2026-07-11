import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

interface LoginCredentials {
  email: string;
  password: string;
}

interface LoginError {
  type: 'INVALID_CREDENTIALS' | 'ACCOUNT_BLOCKED' | 'EMAIL_NOT_VERIFIED';
  message: string;
}

@Component({
  selector: 'app-login-page',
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
            Votre espace de réservation professionnel
          </p>
          <p class="text-slate-300 max-w-md leading-relaxed">
            Trouvez et réservez l'espace idéal pour vos événements en quelques clics.
          </p>
        </div>

        <div class="relative z-10 mt-auto text-center">
          <span class="text-slate-400">Nouveau sur SallesConnect ? </span>
          <a routerLink="/auth/register" class="text-amber-500 font-medium hover:text-amber-400 transition-colors">
            Créer un compte &rarr;
          </a>
        </div>
      </div>

      <!-- Côté Droit (Formulaire) -->
      <div class="flex items-center justify-center p-4 sm:p-8 overflow-y-auto bg-gray-50 h-screen lg:h-auto">
        <div class="w-full max-w-sm bg-white rounded-2xl shadow-none lg:shadow-xl p-6 sm:p-8">
          
          <!-- Bannières d'erreur -->
          @if (loginError(); as err) {
            <div class="mb-6 animate-in fade-in slide-in-from-top-2">
              @if (err.type === 'INVALID_CREDENTIALS') {
                <div class="bg-red-50 border border-red-300 rounded-lg p-4 flex gap-3 text-sm text-red-800">
                  <span class="material-icons text-red-500 mt-0.5">error_outline</span>
                  <p>Identifiants incorrects. Vérifiez votre email et mot de passe.</p>
                </div>
              } @else if (err.type === 'ACCOUNT_BLOCKED') {
                <div class="bg-amber-50 border border-amber-300 rounded-lg p-4 flex gap-3 text-sm text-amber-800">
                  <span class="material-icons text-amber-500 mt-0.5">warning_amber</span>
                  <p>Votre compte est bloqué suite à des impayés. Contactez l'administration.</p>
                </div>
              } @else if (err.type === 'EMAIL_NOT_VERIFIED') {
                <div class="bg-blue-50 border border-blue-300 rounded-lg p-4 flex gap-3 text-sm text-blue-800">
                  <span class="material-icons text-blue-500 mt-0.5">mark_email_unread</span>
                  <div>
                    <p class="mb-2">Vérifiez votre email avant de vous connecter.</p>
                    <button class="text-blue-600 font-bold hover:underline">Renvoyer l'email de vérification</button>
                  </div>
                </div>
              }
            </div>
          }

          <div class="mb-8 text-center lg:text-left">
            <h1 class="text-3xl font-bold font-display text-gray-900 mb-2">Connexion</h1>
            <p class="text-gray-500">Accédez à votre espace personnel</p>
          </div>

          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="space-y-5">
            
            <!-- Email -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input 
                type="email" 
                formControlName="email" 
                class="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-shadow"
                [ngClass]="{'border-red-500 ring-1 ring-red-500 focus:ring-red-500 focus:border-red-500': (f['email'].invalid && f['email'].touched) || loginError()}">
              @if (f['email'].invalid && f['email'].touched) {
                <p class="text-xs text-red-500 mt-1">
                  @if (f['email'].errors?.['required']) { L'email est requis. }
                  @if (f['email'].errors?.['email']) { Le format de l'email est invalide. }
                </p>
              }
            </div>

            <!-- Mot de passe -->
            <div>
              <div class="flex justify-between items-center mb-1">
                <label class="block text-sm font-medium text-gray-700">Mot de passe</label>
                <a routerLink="/auth/forgot-password" class="text-sm font-medium text-amber-600 hover:text-amber-700 transition-colors">Mot de passe oublié ?</a>
              </div>
              <div class="relative">
                <input 
                  [type]="showPassword() ? 'text' : 'password'" 
                  formControlName="password" 
                  class="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-shadow pr-10"
                  [ngClass]="{'border-red-500 ring-1 ring-red-500 focus:ring-red-500 focus:border-red-500': (f['password'].invalid && f['password'].touched) || loginError()}">
                <button 
                  type="button" 
                  (click)="showPassword.update(v => !v)"
                  class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                  <span class="material-icons text-xl">{{ showPassword() ? 'visibility_off' : 'visibility' }}</span>
                </button>
              </div>
              @if (f['password'].invalid && f['password'].touched) {
                <p class="text-xs text-red-500 mt-1">Le mot de passe est requis.</p>
              }
            </div>

            <!-- Submit -->
            <button 
              type="submit" 
              [disabled]="loginForm.invalid || isLoading()"
              class="w-full flex justify-center items-center py-3.5 px-4 border border-transparent text-base font-bold rounded-xl text-slate-900 bg-amber-500 hover:bg-amber-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm mt-6">
              @if (isLoading()) {
                <span class="material-icons animate-spin mr-2">refresh</span>
                Connexion...
              } @else {
                Se connecter
              }
            </button>
            
            <div class="relative py-4">
              <div class="absolute inset-0 flex items-center">
                <div class="w-full border-t border-gray-200"></div>
              </div>
              <div class="relative flex justify-center text-sm">
                <span class="px-2 bg-white text-gray-500">ou</span>
              </div>
            </div>

            <div class="text-center">
              <a routerLink="/auth/register" class="w-full inline-flex justify-center items-center py-3.5 px-4 border-2 border-gray-200 text-base font-bold rounded-xl text-gray-700 bg-white hover:bg-gray-50 transition-colors">
                Créer un compte
              </a>
            </div>

          </form>
        </div>
      </div>
    </div>
  `
})
export class LoginPageComponent {
  fb = inject(FormBuilder);
  authService = inject(AuthService);
  router = inject(Router);
  route = inject(ActivatedRoute);

  isLoading = signal(false);
  showPassword = signal(false);
  loginError = signal<LoginError | null>(null);

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  get f() { return this.loginForm.controls; }

  onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.loginError.set(null);

    const credentials = this.loginForm.getRawValue() as LoginCredentials;

    this.authService.login(credentials).subscribe({
      next: (response) => {
        // Le token est déjà stocké dans le service mocké
        const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/mon-espace';
        this.router.navigateByUrl(returnUrl);
      },
      error: (err: any) => {
        this.isLoading.set(false);
        this.loginError.set(this.mapError(err));
      }
    });
  }

  private mapError(err: any): LoginError {
    if (err.error && err.error.type) {
       if (err.error.type === 'ACCOUNT_BLOCKED') return { type: 'ACCOUNT_BLOCKED', message: '' };
       if (err.error.type === 'EMAIL_NOT_VERIFIED') return { type: 'EMAIL_NOT_VERIFIED', message: '' };
    }
    // Fallback or explicit invalid credentials
    return { type: 'INVALID_CREDENTIALS', message: '' };
  }
}
