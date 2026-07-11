import { Component, inject, signal, computed, ViewChildren, QueryList, ElementRef, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AppNavbarComponent } from '../../../shared/components/navbar/app-navbar.component';

interface OtpState {
  digits: string[];
  isComplete: boolean;
  isVerifying: boolean;
  isVerified: boolean;
  error: string | null;
}

@Component({
  selector: 'app-verify-email-page',
  standalone: true,
  imports: [CommonModule, RouterLink, AppNavbarComponent],
  template: `
    <app-navbar variant="minimal">
      <div class="flex items-center justify-center w-full">
        <a routerLink="/" class="flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-8 h-8 text-emerald-600">
            <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Z" />
          </svg>
          <span class="text-xl font-bold font-display text-gray-900 tracking-tight">SallesConnect</span>
        </a>
      </div>
    </app-navbar>

    <div class="min-h-screen flex items-center justify-center bg-gray-50 p-4 pt-20">
      <div class="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 transition-all duration-500">
        
        @if (!isVerified()) {
          <div class="text-center animate-in fade-in zoom-in-95 duration-300">
            <!-- Icône Email -->
            <div class="w-20 h-20 mx-auto bg-blue-50 rounded-full flex items-center justify-center text-blue-500 mb-6">
              <span class="material-icons text-4xl">mark_email_unread</span>
            </div>
            
            <h1 class="text-2xl font-bold font-display text-gray-900 mb-2">Vérifiez votre adresse email</h1>
            <p class="text-gray-500 mb-8">
              Un code à 6 chiffres a été envoyé à<br>
              <span class="font-medium text-gray-700">{{ maskedEmail() }}</span>
            </p>
            
            <!-- OTP Input -->
            <div class="flex gap-2 sm:gap-3 justify-center my-8" [ngClass]="{'animate-shake': hasError()}">
              @for (digit of digits(); track $index) {
                <input 
                  type="text" 
                  maxlength="1" 
                  inputmode="numeric"
                  class="w-10 h-12 sm:w-12 sm:h-14 text-center text-xl sm:text-2xl font-bold border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-colors"
                  [class.border-gray-300]="!digits()[$index]"
                  [class.border-amber-500]="digits()[$index]"
                  [class.border-green-500]="isVerified()"
                  [class.border-red-500]="hasError()"
                  #otpInput
                  [value]="digits()[$index]"
                  (input)="onDigitInput($event, $index)"
                  (keydown)="onKeyDown($event, $index)"
                  (paste)="onPaste($event)">
              }
            </div>
            
            <!-- Erreur -->
            <div class="h-6 mb-4">
              @if (hasError()) {
                <p class="text-red-500 text-sm font-medium animate-in fade-in">
                  Code incorrect. Vérifiez et réessayez.
                </p>
              }
            </div>

            <!-- Valider -->
            <button 
              (click)="verify()"
              [disabled]="!isOtpComplete() || isVerifying()"
              class="w-full flex justify-center items-center py-3.5 px-4 border border-transparent text-base font-bold rounded-xl text-slate-900 bg-amber-500 hover:bg-amber-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm mb-6">
              @if (isVerifying()) {
                <span class="material-icons animate-spin mr-2">refresh</span>
                Vérification...
              } @else {
                Valider mon compte
              }
            </button>
            
            <!-- Resend -->
            <div class="text-sm">
              @if (cooldown() > 0) {
                <span class="text-gray-400 font-medium">Renvoyer le code dans {{ cooldown() }}s</span>
              } @else {
                <button (click)="resendCode()" class="text-amber-600 hover:text-amber-700 font-bold transition-colors">
                  Renvoyer le code
                </button>
              }
            </div>
          </div>
        } @else {
          <!-- État vérifié -->
          <div class="text-center animate-in fade-in zoom-in-95 duration-500">
            <div class="w-20 h-20 mx-auto bg-green-100 rounded-full flex items-center justify-center text-green-500 mb-6 animate-bounce" style="animation-iteration-count: 1;">
              <span class="material-icons text-5xl">check</span>
            </div>
            
            <h2 class="text-2xl font-bold font-display text-gray-900 mb-2">Email vérifié avec succès !</h2>
            <p class="text-gray-500 mb-8">Votre compte est maintenant actif.</p>
            
            <p class="text-sm font-medium text-amber-600 mb-4 animate-pulse">
              Redirection dans {{ redirectCountdown() }}s...
            </p>

            <div class="w-full bg-gray-100 rounded-full h-2 mb-4 overflow-hidden">
              <div class="bg-green-500 h-2 rounded-full transition-all ease-linear" [style.transitionDuration]="'1s'" [style.width]="((3 - redirectCountdown()) / 3) * 100 + '%'"></div>
            </div>
          </div>
        }

      </div>
    </div>

    <!-- Styles additionnels pour animation shake -->
    <style>
      .animate-shake {
        animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both;
      }
      @keyframes shake {
        10%, 90% { transform: translate3d(-1px, 0, 0); }
        20%, 80% { transform: translate3d(2px, 0, 0); }
        30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
        40%, 60% { transform: translate3d(4px, 0, 0); }
      }
    </style>
  `
})
export class VerifyEmailPageComponent implements OnInit, OnDestroy {
  authService = inject(AuthService);
  router = inject(Router);
  route = inject(ActivatedRoute);

  email = '';
  
  maskedEmail = computed(() => {
    const e = this.email;
    if (!e) return '';
    const parts = e.split('@');
    if (parts.length !== 2) return e;
    const name = parts[0];
    const domain = parts[1];
    if (name.length <= 2) return `${name}***@${domain}`;
    return `${name.substring(0, 2)}${'*'.repeat(name.length - 2)}@${domain}`;
  });

  digits = signal<string[]>(Array(6).fill(''));
  isOtpComplete = computed(() => this.digits().every(d => d !== ''));
  isVerifying = signal(false);
  isVerified = signal(false);
  hasError = signal(false);
  cooldown = signal(0);
  redirectCountdown = signal(3);

  @ViewChildren('otpInput') inputRefs!: QueryList<ElementRef<HTMLInputElement>>;

  private cooldownInterval: any;
  private redirectInterval: any;

  ngOnInit() {
    this.email = this.route.snapshot.queryParams['email'] || '';
    if (!this.email) {
      this.router.navigate(['/auth/login']);
    }
  }

  ngOnDestroy() {
    if (this.cooldownInterval) clearInterval(this.cooldownInterval);
    if (this.redirectInterval) clearInterval(this.redirectInterval);
  }

  onDigitInput(event: Event, index: number) {
    const input = event.target as HTMLInputElement;
    let value = input.value;
    
    // N'accepter que les chiffres
    value = value.replace(/[^0-9]/g, '');
    input.value = value;

    if (value) {
      this.hasError.set(false);
      const newDigits = [...this.digits()];
      newDigits[index] = value;
      this.digits.set(newDigits);
      
      // Focus suivant
      if (index < 5) {
        this.focusInput(index + 1);
      }
    } else {
      const newDigits = [...this.digits()];
      newDigits[index] = '';
      this.digits.set(newDigits);
    }
  }

  onKeyDown(event: KeyboardEvent, index: number) {
    if (event.key === 'Backspace') {
      const newDigits = [...this.digits()];
      if (!newDigits[index] && index > 0) {
        // Déjà vide, on recule
        this.focusInput(index - 1);
      } else {
        // Vider la case actuelle
        newDigits[index] = '';
        this.digits.set(newDigits);
        this.hasError.set(false);
      }
    }
  }

  onPaste(event: ClipboardEvent) {
    event.preventDefault();
    const pastedData = event.clipboardData?.getData('text');
    if (!pastedData) return;

    // Extraire uniquement les chiffres
    const numbersOnly = pastedData.replace(/[^0-9]/g, '').substring(0, 6);
    if (numbersOnly) {
      const newDigits = [...this.digits()];
      for (let i = 0; i < numbersOnly.length; i++) {
        if (i < 6) newDigits[i] = numbersOnly[i];
      }
      this.digits.set(newDigits);
      this.hasError.set(false);
      
      // Focus le dernier ou le prochain vide
      const nextIndex = Math.min(numbersOnly.length, 5);
      this.focusInput(nextIndex);
    }
  }

  private focusInput(index: number) {
    setTimeout(() => {
      const inputs = this.inputRefs.toArray();
      if (inputs[index]) {
        inputs[index].nativeElement.focus();
        // Sélecter le texte pour écraser facilement
        inputs[index].nativeElement.select();
      }
    });
  }

  verify() {
    if (!this.isOtpComplete()) return;
    
    this.isVerifying.set(true);
    this.hasError.set(false);
    
    const code = this.digits().join('');

    this.authService.verifyEmail(code, this.email).subscribe({
      next: () => {
        this.isVerifying.set(false);
        this.isVerified.set(true);
        this.startRedirectCountdown();
      },
      error: () => {
        this.isVerifying.set(false);
        this.hasError.set(true);
        // Effacer les inputs après erreur
        setTimeout(() => {
           this.digits.set(Array(6).fill(''));
           this.focusInput(0);
        }, 1000);
      }
    });
  }

  resendCode() {
    if (this.cooldown() > 0) return;
    
    this.authService.resendVerification(this.email).subscribe();
    this.startCooldown();
  }

  private startCooldown() {
    this.cooldown.set(60);
    if (this.cooldownInterval) clearInterval(this.cooldownInterval);
    
    this.cooldownInterval = setInterval(() => {
      const current = this.cooldown();
      if (current <= 1) {
        this.cooldown.set(0);
        clearInterval(this.cooldownInterval);
      } else {
        this.cooldown.set(current - 1);
      }
    }, 1000);
  }

  private startRedirectCountdown() {
    this.redirectCountdown.set(3);
    this.redirectInterval = setInterval(() => {
      const current = this.redirectCountdown();
      if (current <= 1) {
        clearInterval(this.redirectInterval);
        this.router.navigate(['/mon-espace']);
      } else {
        this.redirectCountdown.set(current - 1);
      }
    }, 1000);
  }
}
