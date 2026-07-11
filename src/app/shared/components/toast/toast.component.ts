import { Component, Input, Output, EventEmitter, OnInit, OnDestroy, inject, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Toast, ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast-item',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="pointer-events-auto w-full max-w-sm overflow-hidden rounded-xl bg-white shadow-lg ring-1 ring-black ring-opacity-5 transition-all flex flex-col relative group"
         (mouseenter)="pauseTimer()" (mouseleave)="resumeTimer()">
      <!-- Border gauche colorée -->
      <div class="absolute left-0 top-0 bottom-0 w-1" [ngClass]="borderClass()"></div>
      
      <div class="p-4 pl-5">
        <div class="flex items-start">
          <div class="flex-shrink-0">
            @switch (toast.type) {
              @case ('success') { <span class="text-green-500">✅</span> }
              @case ('error') { <span class="text-red-500">❌</span> }
              @case ('warning') { <span class="text-amber-500">⚠️</span> }
              @case ('info') { <span class="text-blue-500">ℹ️</span> }
            }
          </div>
          <div class="ml-3 w-0 flex-1 pt-0.5">
            <p class="text-sm font-medium text-gray-900">{{ toast.title }}</p>
            @if (toast.message) {
              <p class="mt-1 text-sm text-gray-500">{{ toast.message }}</p>
            }
            @if (toast.actionLabel && toast.actionFn) {
              <div class="mt-2">
                <button type="button" (click)="handleAction()" class="text-sm font-medium focus:outline-none" [ngClass]="textClass()">
                  {{ toast.actionLabel }}
                </button>
              </div>
            }
          </div>
          <div class="ml-4 flex flex-shrink-0">
            <button type="button" (click)="dismiss.emit()" class="inline-flex rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2">
              <span class="sr-only">Fermer</span>
              <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
      <!-- Progress bar -->
      @if (toast.duration) {
        <div class="h-1 w-full bg-gray-100 overflow-hidden">
           <div class="h-full transition-all duration-100 ease-linear" [ngClass]="bgClass()" [style.width.%]="progress"></div>
        </div>
      }
    </div>
  `
})
export class ToastItemComponent implements OnInit, OnDestroy {
  @Input({ required: true }) toast!: Toast;
  @Output() dismiss = new EventEmitter<void>();
  
  progress = 100;
  private intervalId: any;
  private remainingTime: number = 0;
  private totalTime: number = 0;
  private lastUpdate: number = 0;
  private ngZone = inject(NgZone);

  ngOnInit() {
    if (this.toast.duration) {
      this.totalTime = this.toast.duration;
      this.remainingTime = this.totalTime;
      this.startTimer();
    }
  }

  ngOnDestroy() {
    this.clearTimer();
  }

  borderClass() {
    switch(this.toast.type) {
      case 'success': return 'bg-green-500';
      case 'error': return 'bg-red-500';
      case 'warning': return 'bg-amber-500';
      case 'info': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  }

  bgClass() {
    return this.borderClass();
  }

  textClass() {
    switch(this.toast.type) {
      case 'success': return 'text-green-600 hover:text-green-500';
      case 'error': return 'text-red-600 hover:text-red-500';
      case 'warning': return 'text-amber-600 hover:text-amber-500';
      case 'info': return 'text-blue-600 hover:text-blue-500';
      default: return 'text-gray-600 hover:text-gray-500';
    }
  }

  handleAction() {
    if (this.toast.actionFn) {
      this.toast.actionFn();
    }
    this.dismiss.emit();
  }

  pauseTimer() {
    if (this.toast.duration) {
      this.clearTimer();
    }
  }

  resumeTimer() {
    if (this.toast.duration && this.remainingTime > 0) {
      this.startTimer();
    }
  }

  private startTimer() {
    this.lastUpdate = Date.now();
    this.ngZone.runOutsideAngular(() => {
      this.intervalId = setInterval(() => {
        const now = Date.now();
        const delta = now - this.lastUpdate;
        this.lastUpdate = now;
        this.remainingTime -= delta;
        
        this.ngZone.run(() => {
          this.progress = Math.max(0, (this.remainingTime / this.totalTime) * 100);
          if (this.remainingTime <= 0) {
            this.clearTimer();
            this.dismiss.emit();
          }
        });
      }, 50);
    });
  }

  private clearTimer() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [ToastItemComponent],
  template: `
    <div aria-live="assertive" class="pointer-events-none fixed inset-0 flex items-end px-4 py-6 sm:items-start sm:p-6 z-[9999]">
      <div class="flex w-full flex-col items-center space-y-4 sm:items-end">
        @for (toast of toastService.toasts(); track toast.id) {
          <app-toast-item [toast]="toast" (dismiss)="toastService.dismiss(toast.id)"></app-toast-item>
        }
      </div>
    </div>
  `
})
export class ToastContainerComponent {
  toastService = inject(ToastService);
}
