import { Component, Input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  imports: [CommonModule],
  template: `
    @for (item of items(); track $index) {
      <ng-container [ngSwitch]="type">
        
        <ng-container *ngSwitchCase="'reservation-card'">
          <div class="shimmer rounded-xl h-28 w-full mb-3"></div>
        </ng-container>

        <ng-container *ngSwitchCase="'table-row'">
          <div class="flex gap-4 py-3 border-b border-gray-100">
            <div class="shimmer h-4 rounded w-1/4"></div>
            <div class="shimmer h-4 rounded w-1/4"></div>
            <div class="shimmer h-4 rounded w-1/6"></div>
            <div class="shimmer h-4 rounded w-1/6"></div>
            <div class="shimmer h-8 rounded-full w-8"></div>
          </div>
        </ng-container>

        <ng-container *ngSwitchCase="'kpi-card'">
          <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col gap-4">
            <div class="flex justify-between items-start">
              <div class="shimmer h-4 rounded w-24"></div>
              <div class="shimmer h-8 w-8 rounded-full"></div>
            </div>
            <div class="shimmer h-8 rounded w-32 mt-2"></div>
          </div>
        </ng-container>

        <ng-container *ngSwitchCase="'profile'">
          <div class="flex items-center gap-4">
            <div class="shimmer h-12 w-12 rounded-full"></div>
            <div class="flex flex-col gap-2">
              <div class="shimmer h-4 rounded w-32"></div>
              <div class="shimmer h-3 rounded w-24"></div>
            </div>
          </div>
        </ng-container>

        <ng-container *ngSwitchCase="'chart'">
          <div class="shimmer h-64 w-full rounded-xl"></div>
        </ng-container>
        
        <ng-container *ngSwitchCase="'notification'">
          <div class="flex gap-4 p-4 border-b border-gray-50">
             <div class="shimmer h-10 w-10 rounded-full flex-shrink-0"></div>
             <div class="flex flex-col gap-2 w-full">
                <div class="shimmer h-4 rounded w-3/4"></div>
                <div class="shimmer h-3 rounded w-1/2"></div>
             </div>
          </div>
        </ng-container>

        <ng-container *ngSwitchDefault>
          <div class="shimmer h-4 rounded w-full mb-2"></div>
        </ng-container>
      </ng-container>
    }
  `
})
export class SkeletonComponent {
  @Input() type: 'reservation-card' | 'table-row' | 'kpi-card' | 'profile' | 'chart' | 'notification' | 'default' = 'default';
  @Input() count: number = 1;

  items = computed(() => {
    // Array creation hack for iteration in template
    return Array.from({ length: this.count });
  });
}
