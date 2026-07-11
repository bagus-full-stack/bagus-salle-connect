import { Component, inject, signal, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { Subscription, timer } from 'rxjs';
import { take } from 'rxjs/operators';

type ForgotPasswordStep = 'FORM' | 'EMAIL_SENT';

@Component({
  selector: 'app-forgot-password-page',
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
          
          @if (step() === 'FORM') {
            <a routerLink="/auth/login" class="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors mb-8">
              <span class="material-icons text-[18px]">arrow_back</span>
              Retour à la connexion
            </a>

            <div class="mb-8">
              <div class="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center mb-6 relative">
                <span class="material-icons text-amber-600 text-2xl">lock</span>
                <span class="absolute -top-1 -right-1 bg-white text-amber-600 rounded-full w-5 h-5 flex items-center justify-center border border-amber-100 text-[10px] font-bold">?</span>
              </div>
              <h2 class="text-3xl font-bold font-display text-gray-900 mb-2 tracking-tight">Mot de passe oublié ?</h2>
              <p class="text-gray-500 text-sm">
                Entrez l'adresse e-mail associée à votre compte. Pour des raisons de sécurité, nous ne confirmons pas l'existence du compte à cette étape.
              </p>
            </div>

            @if (rateLimited()) {
              <div class="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex items-start gap-3">
                <span class="material-icons text-amber-500 mt-0.5">error_outline</span>
                <div>
                  <p class="text-sm font-bold text-amber-900">Trop de tentatives</p>
                  <p class="text-sm text-amber-700">Veuillez réessayer dans {{ cooldown() }} seconde(s).</p>
                </div>
              </div>
            }

            <form [formGroup]="forgotForm" (ngSubmit)="onSubmit()" class="space-y-5">
              <div>
                <label for="email" class="block text-sm font-bold text-gray-700 mb-1.5">Adresse e-mail</label>
                <div class="relative">
                  <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span class="material-icons text-gray-400 text-[20px]">mail</span>
                  </div>
                  <input 
                    type="email" 
                    id="email" 
                    formControlName="email"
                    class="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 sm:text-sm transition-colors bg-gray-50/50 focus:bg-white" 
                    placeholder="vous@entreprise.com"
                  >
                </div>
                @if (forgotForm.get('email')?.invalid && forgotForm.get('email')?.touched) {
                  <p class="mt-1.5 text-sm text-red-500 flex items-center gap-1">
                    <span class="material-icons text-[16px]">error</span>
                    Veuillez entrer une adresse e-mail valide.
                  </p>
                }
              </div>

              <button 
                type="submit" 
                [disabled]="forgotForm.invalid || isLoading() || rateLimited()"
                class="w-full flex justify-center items-center py-2.5 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-amber-500 hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-2">
                @if (isLoading()) {
                  <span class="material-icons animate-spin text-[20px] mr-2">refresh</span>
                  Envoi en cours...
                } @else {
                  Envoyer le lien
                }
              </button>
            </form>
          } @else if (step() === 'EMAIL_SENT') {
            <div class="text-center">
              <div class="mx-auto w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mb-6 relative">
                <span class="material-icons text-emerald-500 text-3xl">mail_outline</span>
                <div class="absolute bottom-0 right-0 w-6 h-6 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center">
                  <span class="material-icons text-white text-[14px]">check</span>
                </div>
              </div>
              
              <h2 class="text-3xl font-bold font-display text-gray-900 mb-3 tracking-tight">Vérifiez votre boîte mail</h2>
              <p class="text-gray-500 mb-6">
                Si un compte correspond à <strong class="text-gray-800">{{ forgotForm.value.email }}</strong>, un e-mail avec un lien de réinitialisation a été envoyé.
              </p>

              <div class="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-8 text-left flex items-start gap-3">
                <span class="material-icons text-blue-500 mt-0.5">info</span>
                <p class="text-sm text-blue-800">
                  Si vous ne le trouvez pas, vérifiez votre dossier de courriers indésirables (spams).
                </p>
              </div>

              <div class="space-y-4">
                <button 
                  (click)="resendCode()"
                  [disabled]="resendCooldown() > 0"
                  class="w-full flex justify-center items-center py-2.5 px-4 border border-gray-300 rounded-xl shadow-sm text-sm font-bold text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                  @if (resendCooldown() > 0) {
                    Renvoyer l'e-mail ({{ resendCooldown() }}s)
                  } @else {
                    <span class="material-icons text-[20px] mr-2">replay</span>
                    Renvoyer l'e-mail
                  }
                </button>

                <a routerLink="/auth/login" class="inline-block w-full text-center text-sm font-bold text-gray-600 hover:text-gray-900 transition-colors">
                  Retour à la connexion
                </a>
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `
})
export class ForgotPasswordPageComponent implements OnDestroy {
  authService = inject(AuthService);
  fb = inject(FormBuilder);

  step = signal<ForgotPasswordStep>('FORM');
  isLoading = signal(false);
  rateLimited = signal(false);
  cooldown = signal(0);
  resendCooldown = signal(0);

  private cooldownSub?: Subscription;
  private resendCooldownSub?: Subscription;

  forgotForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]]
  });

  onSubmit() {
    if (this.forgotForm.invalid || this.rateLimited()) return;

    this.isLoading.set(true);
    const email = this.forgotForm.value.email!;
    
    this.authService.forgotPassword(email).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.step.set('EMAIL_SENT');
        this.startResendCooldown(60);
      },
      error: (err) => {
        this.isLoading.set(false);
        if (err.status === 429) {
          this.rateLimited.set(true);
          this.startCooldown(60);
        } else {
          // Fallback to EMAIL_SENT for generic errors for security
          this.step.set('EMAIL_SENT');
          this.startResendCooldown(60);
        }
      }
    });
  }

  resendCode() {
    if (this.resendCooldown() > 0) return;
    
    // Simulate resend
    this.startResendCooldown(60);
  }

  startCooldown(seconds: number) {
    this.cooldown.set(seconds);
    if (this.cooldownSub) this.cooldownSub.unsubscribe();
    
    this.cooldownSub = timer(1000, 1000).pipe(
      take(seconds)
    ).subscribe({
      next: () => this.cooldown.update(v => v - 1),
      complete: () => {
        this.cooldown.set(0);
        this.rateLimited.set(false);
      }
    });
  }

  startResendCooldown(seconds: number) {
    this.resendCooldown.set(seconds);
    if (this.resendCooldownSub) this.resendCooldownSub.unsubscribe();
    
    this.resendCooldownSub = timer(1000, 1000).pipe(
      take(seconds)
    ).subscribe({
      next: () => this.resendCooldown.update(v => v - 1),
      complete: () => this.resendCooldown.set(0)
    });
  }

  ngOnDestroy() {
    if (this.cooldownSub) this.cooldownSub.unsubscribe();
    if (this.resendCooldownSub) this.resendCooldownSub.unsubscribe();
  }
}
