import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-kpi-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-xl border border-gray-200 shadow-sm p-6 hover:scale-105 transition-transform duration-300 flex flex-col h-full relative overflow-hidden">
      <!-- Decorator line -->
      <div class="absolute top-0 left-0 w-full h-1" [ngClass]="accentColorClass()"></div>
      
      <div class="flex items-start justify-between mb-4">
        <div>
          <p class="text-sm font-medium text-gray-500">{{ label() }}</p>
          <h3 class="text-3xl font-bold font-display text-gray-900 mt-1">{{ value() }}</h3>
        </div>
        <div class="w-12 h-12 rounded-lg flex items-center justify-center" [ngClass]="iconBgClass()">
          <span class="material-icons" [ngClass]="iconTextClass()">{{ icon() }}</span>
        </div>
      </div>
      
      <div class="mt-auto">
        <p class="text-sm flex items-center gap-1" [ngClass]="trendTextClass()">
          @if (trendType() === 'up') {
            <span class="material-icons text-[16px]">arrow_upward</span>
          } @else if (trendType() === 'down') {
            <span class="material-icons text-[16px]">arrow_downward</span>
          } @else if (trendType() === 'neutral') {
            <span class="material-icons text-[16px]">horizontal_rule</span>
          }
          <span class="font-medium">{{ trend() }}</span>
        </p>
        <p class="text-xs text-gray-400 mt-1">{{ sublabel() }}</p>
      </div>
    </div>
  `
})
export class KpiCardComponent {
  label = input.required<string>();
  value = input.required<number | string>();
  sublabel = input.required<string>();
  trend = input.required<string>();
  trendType = input<'up' | 'down' | 'neutral' | 'none'>('none');
  icon = input.required<string>();
  accentColor = input<'amber' | 'green' | 'blue' | 'red' | 'gray'>('gray');

  accentColorClass(): string {
    switch(this.accentColor()) {
      case 'amber': return 'bg-amber-500';
      case 'green': return 'bg-emerald-500';
      case 'blue': return 'bg-blue-500';
      case 'red': return 'bg-red-500';
      default: return 'bg-gray-400';
    }
  }

  iconBgClass(): string {
    switch(this.accentColor()) {
      case 'amber': return 'bg-amber-50';
      case 'green': return 'bg-emerald-50';
      case 'blue': return 'bg-blue-50';
      case 'red': return 'bg-red-50';
      default: return 'bg-gray-50';
    }
  }

  iconTextClass(): string {
    switch(this.accentColor()) {
      case 'amber': return 'text-amber-600';
      case 'green': return 'text-emerald-600';
      case 'blue': return 'text-blue-600';
      case 'red': return 'text-red-600';
      default: return 'text-gray-600';
    }
  }

  trendTextClass(): string {
    switch(this.trendType()) {
      case 'up': return 'text-emerald-600';
      case 'down': return 'text-red-600';
      case 'neutral': return 'text-gray-500';
      default: return 'text-gray-500';
    }
  }
}
