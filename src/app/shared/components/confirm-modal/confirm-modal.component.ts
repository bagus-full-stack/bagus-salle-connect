import { Component, inject, signal, effect, OnDestroy, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ConfirmService } from '../../../core/services/confirm.service';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    @if (confirmService.state(); as state) {
      <div class="relative z-[9999]" aria-labelledby="modal-title" role="dialog" aria-modal="true">
        <!-- Backdrop -->
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" (click)="onBackdropClick()"></div>

        <div class="fixed inset-0 z-10 w-screen overflow-y-auto">
          <div class="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
            <!-- Modal panel -->
            <div class="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg">
              <div class="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
                <div class="sm:flex sm:items-start">
                  
                  <!-- Icon -->
                  @if (state.type === 'destructive') {
                    <div class="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                      <svg class="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                    </div>
                  } @else {
                    <div class="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-slate-100 sm:mx-0 sm:h-10 sm:w-10">
                      <svg class="h-6 w-6 text-slate-600" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.153 1.009 1.171 2.536.04 3.593l-1.354 1.267c-.105.098-.171.231-.171.373V13m0 3h.01M12 21a9 9 0 100-18 9 9 0 000 18z" />
                      </svg>
                    </div>
                  }

                  <div class="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left w-full">
                    <h3 class="text-lg font-bold leading-6 text-gray-900" id="modal-title">{{ state.title }}</h3>
                    <div class="mt-2">
                      <p class="text-sm text-gray-500">{{ state.message }}</p>
                    </div>
                    
                    @if (state.type === 'typed' && state.typedConfirmText) {
                      <div class="mt-4">
                        <label class="block text-sm font-medium text-gray-700">Veuillez taper <span class="font-bold text-gray-900">{{ state.typedConfirmText }}</span> pour confirmer :</label>
                        <input type="text" [(ngModel)]="typedInput" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-slate-500 focus:ring-slate-500 sm:text-sm p-2 border">
                      </div>
                    }
                  </div>
                </div>
              </div>
              <div class="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
                <button type="button" (click)="confirm()" [disabled]="!canConfirm()"
                        class="inline-flex w-full justify-center rounded-xl px-3 py-2 text-sm font-semibold shadow-sm sm:ml-3 sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
                        [ngClass]="state.type === 'destructive' ? 'bg-red-600 text-white hover:bg-red-500' : 'bg-slate-900 text-white hover:bg-slate-800'">
                  {{ state.confirmLabel }}
                  @if (countdownLeft() > 0) {
                    ({{ countdownLeft() }})
                  }
                </button>
                <button type="button" (click)="cancel()" 
                        class="mt-3 inline-flex w-full justify-center rounded-xl bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto">
                  {{ state.cancelLabel || 'Annuler' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class ConfirmModalComponent implements OnDestroy {
  confirmService = inject(ConfirmService);
  
  countdownLeft = signal(0);
  typedInput = '';
  private intervalId: any;

  constructor() {
    effect(() => {
      const state = this.confirmService.state();
      if (state && state.delayConfirmMs && state.delayConfirmMs > 0) {
        this.startCountdown(state.delayConfirmMs);
      } else {
        this.clearCountdown();
      }
      if (!state) {
        this.typedInput = '';
      }
    });
  }

  canConfirm(): boolean {
    const state = this.confirmService.state();
    if (!state) return false;
    
    if (this.countdownLeft() > 0) return false;
    
    if (state.type === 'typed') {
      return this.typedInput === state.typedConfirmText;
    }
    
    return true;
  }

  confirm() {
    if (this.canConfirm()) {
      this.confirmService.close(true);
    }
  }

  cancel() {
    this.confirmService.close(false);
  }

  onBackdropClick() {
    const state = this.confirmService.state();
    if (state && state.type !== 'destructive') {
      this.cancel();
    }
  }

  private startCountdown(ms: number) {
    this.clearCountdown();
    this.countdownLeft.set(Math.ceil(ms / 1000));
    
    this.intervalId = setInterval(() => {
      const current = this.countdownLeft();
      if (current > 1) {
        this.countdownLeft.set(current - 1);
      } else {
        this.countdownLeft.set(0);
        this.clearCountdown();
      }
    }, 1000);
  }

  private clearCountdown() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  ngOnDestroy() {
    this.clearCountdown();
  }
}
