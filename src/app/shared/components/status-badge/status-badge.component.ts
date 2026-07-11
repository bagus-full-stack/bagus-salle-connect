import { Component, Input, computed } from '@angular/core';

type BadgeType = 'reservation' | 'payment' | 'account' | 'role';
type BadgeStatus = string;

interface BadgeConfig {
  label: string;
  bg: string;
  text: string;
  icon: string;
}

const BADGE_CONFIGS: Record<BadgeType, Record<string, BadgeConfig>> = {
  reservation: {
    PENDING_APPROVAL: { label: 'En attente', bg: 'bg-amber-100', text: 'text-amber-800', icon: '🕐' },
    APPROVED: { label: 'Approuvée', bg: 'bg-blue-100', text: 'text-blue-800', icon: '✅' },
    CONFIRMED: { label: 'Confirmée', bg: 'bg-green-100', text: 'text-green-800', icon: '✅' },
    REJECTED: { label: 'Rejetée', bg: 'bg-red-100', text: 'text-red-800', icon: '❌' },
    CANCELLED: { label: 'Annulée', bg: 'bg-gray-100', text: 'text-gray-600', icon: '✕' }
  },
  payment: {
    PENDING: { label: 'À régler', bg: 'bg-amber-100', text: 'text-amber-800', icon: '💳' },
    PAID: { label: 'Payé', bg: 'bg-green-100', text: 'text-green-800', icon: '✅' },
    UNPAID: { label: 'Impayé', bg: 'bg-red-100', text: 'text-red-800', icon: '🔴' },
    VALIDATING: { label: 'En validation', bg: 'bg-blue-100', text: 'text-blue-800', icon: '🔵' }
  },
  account: {
    ACTIVE: { label: 'Actif', bg: 'bg-green-100', text: 'text-green-800', icon: '' },
    BLOCKED: { label: 'Bloqué', bg: 'bg-red-100', text: 'text-red-800', icon: '⛔' },
    INACTIVE: { label: 'Inactif', bg: 'bg-gray-100', text: 'text-gray-600', icon: '' }
  },
  role: {
    ADMIN: { label: 'Admin', bg: 'bg-slate-900', text: 'text-white', icon: '🛡️' },
    CLIENT: { label: 'Client', bg: 'bg-blue-100', text: 'text-blue-800', icon: '👤' }
  }
};

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `
    <span [class]="badgeClasses()">
      @if (config().icon) {
        <span>{{ config().icon }}</span>
      }
      <span>{{ config().label }}</span>
    </span>
  `
})
export class StatusBadgeComponent {
  @Input({ required: true }) status!: string;
  @Input({ required: true }) type!: BadgeType;

  config = computed(() => {
    const defaultCfg = { label: this.status || 'Inconnu', bg: 'bg-gray-100', text: 'text-gray-600', icon: '' };
    if (!this.type || !this.status) return defaultCfg;
    const typeConfigs = BADGE_CONFIGS[this.type];
    if (!typeConfigs) return defaultCfg;
    return typeConfigs[this.status] || defaultCfg;
  });

  badgeClasses = computed(() => {
    const c = this.config();
    return `inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${c.bg} ${c.text}`;
  });
}
