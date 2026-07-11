import { Component, inject, signal, computed, ChangeDetectionStrategy, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
  selector: 'app-session-expired-modal',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (authService.sessionExpired()) {
      <div class="fixed inset-0 z-[9999] overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
        <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
          <!-- Backdrop -->
          <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true"></div>

          <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

          <!-- Modal panel -->
          <div class="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-md sm:w-full sm:p-6">
            <div>
              <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-amber-100">
                <svg class="h-6 w-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <div class="mt-3 text-center sm:mt-5">
                <h3 class="text-lg leading-6 font-bold text-gray-900" id="modal-title">Votre session a expiré</h3>
                
                <div class="mt-4 bg-amber-50 border-l-4 border-amber-400 p-3 text-left rounded-r-md">
                  <p class="text-sm text-amber-700 font-medium">{{ contextMessage() }}</p>
                </div>
              </div>
            </div>

            <!-- Login Form -->
            <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="mt-6 space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700">Adresse e-mail</label>
                <div class="mt-1">
                  <input type="email" formControlName="email" readonly class="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-50 text-gray-500 sm:text-sm">
                </div>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700">Mot de passe</label>
                <div class="mt-1 relative">
                  <input [type]="showPassword() ? 'text' : 'password'" formControlName="password" class="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-amber-500 focus:border-amber-500 sm:text-sm" placeholder="Votre mot de passe">
                  <button type="button" (click)="showPassword.set(!showPassword())" class="absolute inset-y-0 right-0 pr-3 flex items-center text-sm text-gray-500 hover:text-gray-700">
                    {{ showPassword() ? 'Masquer' : 'Afficher' }}
                  </button>
                </div>
                @if (errorMessage()) {
                  <p class="mt-2 text-sm text-red-600">{{ errorMessage() }}</p>
                }
                @if (rateLimitCountdown() > 0) {
                  <p class="mt-2 text-sm text-amber-600 font-bold">Réessayez dans {{ rateLimitCountdown() }}s</p>
                }
              </div>

              <div class="flex items-center justify-between">
                <div class="text-sm">
                  <a routerLink="/auth/mot-de-passe-oublie" target="_blank" class="font-medium text-amber-600 hover:text-amber-500">
                    Mot de passe oublié ?
                  </a>
                </div>
              </div>

              <div>
                <button type="submit" [disabled]="loginForm.invalid || isSubmitting() || rateLimitCountdown() > 0" class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 disabled:opacity-50 disabled:cursor-not-allowed">
                  @if (isSubmitting()) {
                    <svg class="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  }
                  Se reconnecter
                </button>
              </div>
            </form>

            <div class="mt-6 border-t border-gray-200 pt-4 text-center">
              <button type="button" (click)="logout()" class="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
                Se connecter avec un autre compte
              </button>
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class SessionExpiredModalComponent implements OnDestroy {
  authService = inject(AuthService);
  router = inject(Router);
  fb = inject(FormBuilder);
  toast = inject(ToastService);

  showPassword = signal(false);
  isSubmitting = signal(false);
  errorMessage = signal('');
  rateLimitCountdown = signal(0);
  private intervalId: any;
  
  loginForm = this.fb.group({
    email: ['user@test.com', Validators.required],
    password: ['', Validators.required]
  });

  contextMessage = computed(() => {
    const lastUrl = localStorage.getItem('lastUrl') || '';
    if (lastUrl.includes('checkout')) return '✅ Votre réservation a été sauvegardée.';
    if (lastUrl.includes('form') || lastUrl.includes('edit')) return '⚠️ Les modifications non enregistrées sont perdues.';
    return '✅ Vous serez redirigé après reconnexion.';
  });

  onSubmit() {
    if (this.loginForm.invalid || this.rateLimitCountdown() > 0) return;
    this.isSubmitting.set(true);
    this.errorMessage.set('');
    
    this.authService.login(this.loginForm.value).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.authService.sessionExpired.set(false);
        this.toast.show('✅ Reconnecté avec succès', 'success');
        this.loginForm.reset({ email: 'user@test.com' });
      },
      error: (err: any) => {
        this.isSubmitting.set(false);
        if (err.status === 401) {
          this.errorMessage.set('Mot de passe incorrect');
        } else if (err.status === 429) {
          this.errorMessage.set('Trop de tentatives. Veuillez patienter.');
          this.startCountdown();
        } else if (err.status === 403) {
          this.errorMessage.set('Compte bloqué');
          this.authService.sessionExpired.set(false);
          this.router.navigate(['/mon-espace/compte-bloque']);
        } else {
          this.errorMessage.set('Erreur inattendue.');
        }
      }
    });
  }

  startCountdown() {
    this.rateLimitCountdown.set(30);
    this.intervalId = setInterval(() => {
      this.rateLimitCountdown.update(c => c - 1);
      if (this.rateLimitCountdown() <= 0) {
        clearInterval(this.intervalId);
      }
    }, 1000);
  }

  logout() {
    localStorage.removeItem('token');
    this.authService.sessionExpired.set(false);
    this.router.navigate(['/auth/login']);
  }
  
  ngOnDestroy() {
    if (this.intervalId) clearInterval(this.intervalId);
  }
}

@Component({
  selector: 'app-session-expired-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen flex bg-white">
      <!-- Left side -->
      <div class="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-20 xl:px-24">
        <div class="mx-auto w-full max-w-sm lg:max-w-md">
          
          <div class="flex items-center gap-2 mb-10">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-8 h-8 text-amber-500">
              <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Z" />
            </svg>
            <span class="font-bold text-xl text-gray-900 tracking-tight">SallesConnect</span>
          </div>

          <h2 class="text-3xl font-extrabold text-gray-900 mb-2">Session expirée</h2>
          <p class="text-sm text-gray-600 mb-8">Pour des raisons de sécurité, votre session a été déconnectée.</p>
          
          <!-- Redirect Context -->
          @if (redirectLabel() !== 'Accueil') {
            <div class="bg-blue-50 border-l-4 border-blue-400 p-4 mb-6">
              <div class="flex">
                <div class="flex-shrink-0">
                  <svg class="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd" />
                  </svg>
                </div>
                <div class="ml-3">
                  <p class="text-sm text-blue-700">
                    Après reconnexion, vous serez redirigé vers : <br>
                    <strong class="font-bold">{{ redirectLabel() }}</strong>
                  </p>
                </div>
              </div>
            </div>
          }

          <div class="mt-6">
            <button (click)="goToLogin()" class="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500">
              Se reconnecter
            </button>
          </div>
          
          <div class="mt-8 border-t border-gray-200 pt-6">
            <details class="group">
              <summary class="flex justify-between items-center font-medium cursor-pointer list-none text-sm text-gray-700">
                <span>Pourquoi suis-je déconnecté ?</span>
                <span class="transition group-open:rotate-180">
                  <svg fill="none" height="24" shape-rendering="geometricPrecision" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" viewBox="0 0 24 24" width="24"><path d="M6 9l6 6 6-6"></path></svg>
                </span>
              </summary>
              <p class="text-sm text-gray-500 mt-3 group-open:animate-fadeIn">
                Par mesure de sécurité, les sessions inactives expirent automatiquement après un certain temps. Cela permet de protéger vos données personnelles et vos informations de réservation.
              </p>
            </details>
          </div>
          
        </div>
      </div>
      
      <!-- Right side - Image -->
      <div class="hidden lg:block relative w-0 flex-1">
        <img class="absolute inset-0 h-full w-full object-cover" src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=1600" alt="Salle de conférence">
        <div class="absolute inset-0 bg-slate-900/60 mix-blend-multiply"></div>
      </div>
    </div>
  `
})
export class SessionExpiredPageComponent {
  router = inject(Router);
  
  redirectLabel = computed(() => {
    const lastUrl = localStorage.getItem('lastUrl');
    if (lastUrl) {
      if (lastUrl.includes('/admin')) return 'Tableau de bord Admin';
      if (lastUrl.includes('/mon-espace')) return 'Votre Espace';
      return 'Page précédente';
    }
    return 'Accueil';
  });
  
  goToLogin() {
    this.router.navigate(['/auth/login']);
  }
}
