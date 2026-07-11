import { Component, input, computed, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

export type EmptyStateType = 
  'no-reservations' | 'no-results' | 'no-invoices' | 'no-notifications' |
  'no-availability' | 'account-blocked' | 'no-gdpr-history' | 'no-documents' |
  'admin-queue-clear' | 'no-payments' | 'no-unpaid' | 'no-users-found' |
  'no-audit-logs' | 'no-blocks' | 'no-rooms';

export interface EmptyStateConfig {
  title: string;
  subtitle: string;
  cta?: { label: string; route: string | null };
  secondaryLink?: { label: string; route: string };
}

const EMPTY_STATE_CONFIGS: Record<EmptyStateType, EmptyStateConfig> = {
  'no-reservations': {
    title: "Vous n'avez pas encore de réservation",
    subtitle: "Trouvez et réservez la salle idéale en quelques clics.",
    cta: { label: "Réserver une salle", route: "/availability" }
  },
  'no-results': {
    title: "Aucune réservation pour ces filtres",
    subtitle: "Essayez de modifier vos critères.",
    cta: { label: "Effacer les filtres", route: null }
  },
  'no-invoices': {
    title: "Aucune facture disponible",
    subtitle: "Vous n'avez pas encore de factures émises pour vos réservations.",
    cta: { label: "Voir mes réservations", route: "/client/reservations" }
  },
  'no-notifications': {
    title: "Tout est calme",
    subtitle: "Vous n'avez aucune nouvelle notification pour le moment."
  },
  'no-availability': {
    title: "Aucune disponibilité",
    subtitle: "La salle n'est pas disponible pour les dates sélectionnées.",
    cta: { label: "Changer les dates", route: null }
  },
  'account-blocked': {
    title: "Compte suspendu",
    subtitle: "Votre compte est actuellement bloqué. Vous ne pouvez pas effectuer de réservations.",
    cta: { label: "Contacter le support", route: null }
  },
  'no-gdpr-history': {
    title: "Aucun historique",
    subtitle: "Aucune action liée à vos données personnelles n'a été enregistrée."
  },
  'no-documents': {
    title: "Aucun document",
    subtitle: "Vous n'avez pas encore téléversé ou reçu de documents."
  },
  'admin-queue-clear': {
    title: "Aucune demande en attente",
    subtitle: "Toutes les demandes ont été traitées. Bon travail !"
  },
  'no-payments': {
    title: "Aucun paiement",
    subtitle: "Vous n'avez effectué aucun paiement récemment."
  },
  'no-unpaid': {
    title: "Tout est en règle",
    subtitle: "Vous n'avez aucune facture en attente de paiement."
  },
  'no-users-found': {
    title: "Aucun utilisateur trouvé",
    subtitle: "Modifiez votre recherche pour trouver des utilisateurs.",
    cta: { label: "Effacer la recherche", route: null }
  },
  'no-audit-logs': {
    title: "Journal d'audit vide",
    subtitle: "Aucune action n'a été enregistrée pour cette période."
  },
  'no-blocks': {
    title: "Aucun blocage",
    subtitle: "Il n'y a pas de périodes de blocage définies pour cette salle.",
    cta: { label: "Ajouter un blocage", route: null }
  },
  'no-rooms': {
    title: "Aucune salle configurée",
    subtitle: "Commencez par créer votre première salle pour recevoir des réservations.",
    cta: { label: "Créer une salle", route: "/admin/rooms/new" }
  }
};

/**
 * EXEMPLES D'UTILISATION :
 * 
 * <app-empty-state type="no-reservations" />
 * 
 * <app-empty-state type="no-results" [showCta]="true" (action)="clearFilters()" />
 * 
 * <app-empty-state 
 *   type="no-results" 
 *   customTitle="Aucune facture pour ce mois" 
 *   customSubtitle="Sélectionnez une autre période." />
 */

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="flex flex-col items-center text-center py-12 px-6">
      
      <!-- ILLUSTRATION ZONE -->
      <div class="mb-6 w-32 h-32 mx-auto">
        @switch (type()) {
          @case ('no-reservations') {
            <!-- SVG calendrier vide chaleureux -->
            <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="60" cy="60" r="45" fill="#f1f5f9" />
              <rect x="35" y="40" width="50" height="50" rx="4" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
              <path d="M35 55H85" stroke="#94a3b8" stroke-width="4"/>
              <path d="M45 35V45" stroke="#fbbf24" stroke-width="4" stroke-linecap="round"/>
              <path d="M75 35V45" stroke="#fbbf24" stroke-width="4" stroke-linecap="round"/>
            </svg>
          }
          @case ('no-results') {
            <!-- SVG loupe vide -->
            <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="60" cy="60" r="45" fill="#f1f5f9" />
              <circle cx="50" cy="50" r="20" stroke="#94a3b8" stroke-width="4"/>
              <path d="M65 65L80 80" stroke="#fbbf24" stroke-width="6" stroke-linecap="round"/>
              <path d="M45 50H55" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>
            </svg>
          }
          @case ('no-invoices') {
            <!-- SVG document rayé -->
            <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="60" cy="60" r="45" fill="#f1f5f9" />
              <path d="M40 30H70L85 45V90C85 92.2091 83.2091 94 81 94H40C37.7909 94 36 92.2091 36 90V34C36 31.7909 37.7909 30 40 30Z" stroke="#94a3b8" stroke-width="4" stroke-linejoin="round"/>
              <path d="M70 30V45H85" stroke="#94a3b8" stroke-width="4" stroke-linejoin="round"/>
              <path d="M48 60H72" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>
              <path d="M48 72H64" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>
              <circle cx="75" cy="75" r="12" fill="#fff" stroke="#fbbf24" stroke-width="3"/>
              <path d="M71 71L79 79M79 71L71 79" stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round"/>
            </svg>
          }
          @case ('no-notifications') {
            <!-- SVG cloche endormie -->
            <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="60" cy="60" r="45" fill="#f1f5f9" />
              <path d="M60 30C50.0589 30 42 38.0589 42 48V65L35 75H85L78 65V48C78 38.0589 69.9411 30 60 30Z" stroke="#94a3b8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M52 75V77C52 81.4183 55.5817 85 60 85C64.4183 85 68 81.4183 68 77V75" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
              <path d="M75 45L85 45L75 35H85" stroke="#fbbf24" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M85 30L92 30L85 23H92" stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          }
          @case ('no-availability') {
            <!-- SVG calendrier avec croix -->
            <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="60" cy="60" r="45" fill="#f1f5f9" />
              <rect x="35" y="40" width="50" height="50" rx="4" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
              <path d="M35 55H85" stroke="#94a3b8" stroke-width="4"/>
              <path d="M45 35V45" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
              <path d="M75 35V45" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
              <circle cx="60" cy="70" r="10" stroke="#fbbf24" stroke-width="3"/>
              <path d="M60 65V70L63 73" stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round"/>
            </svg>
          }
          @case ('account-blocked') {
            <!-- SVG cadenas sur calendrier -->
            <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="60" cy="60" r="45" fill="#f1f5f9" />
              <circle cx="60" cy="45" r="15" stroke="#94a3b8" stroke-width="4"/>
              <path d="M35 90C35 76.1929 46.1929 65 60 65C73.8071 65 85 76.1929 85 90" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
              <rect x="50" y="65" width="20" height="15" rx="3" fill="#fff" stroke="#fbbf24" stroke-width="3"/>
              <path d="M54 65V60C54 56.6863 56.6863 54 60 54C63.3137 54 66 56.6863 66 60V65" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/>
            </svg>
          }
          @case ('no-gdpr-history') {
            <!-- SVG bouclier vide -->
            <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="60" cy="60" r="45" fill="#f1f5f9" />
              <path d="M60 30L35 40V65C35 78.8071 60 90 60 90C60 90 85 78.8071 85 65V40L60 30Z" stroke="#94a3b8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M50 60H70" stroke="#fbbf24" stroke-width="4" stroke-linecap="round"/>
            </svg>
          }
          @case ('no-documents') {
            <!-- SVG dossier vide -->
            <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="60" cy="60" r="45" fill="#f1f5f9" />
              <path d="M35 45H50L55 55H85V85H35V45Z" stroke="#94a3b8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M35 55H85" stroke="#94a3b8" stroke-width="4"/>
              <circle cx="60" cy="70" r="8" stroke="#fbbf24" stroke-width="3"/>
              <path d="M56 66L64 74M64 66L56 74" stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round"/>
            </svg>
          }
          @case ('admin-queue-clear') {
            <!-- SVG inbox vide avec confettis -->
            <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="60" cy="60" r="45" fill="#f1f5f9" />
              <path d="M35 60L45 80H75L85 60V50H35V60Z" stroke="#94a3b8" stroke-width="4" stroke-linejoin="round"/>
              <path d="M35 60H50L55 70H65L70 60H85" stroke="#94a3b8" stroke-width="4" stroke-linejoin="round"/>
              <path d="M60 40V30" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/>
              <path d="M75 45L80 35" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/>
              <path d="M45 45L40 35" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/>
            </svg>
          }
          @case ('no-payments') {
            <!-- SVG portefeuille vide -->
            <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="60" cy="60" r="45" fill="#f1f5f9" />
              <rect x="30" y="45" width="60" height="40" rx="4" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
              <path d="M80 55H70C67.2386 55 65 57.2386 65 60V70C65 72.7614 67.2386 75 70 75H90V55H80Z" stroke="#94a3b8" stroke-width="4" stroke-linejoin="round"/>
              <circle cx="75" cy="65" r="3" fill="#fbbf24"/>
              <path d="M50 45V35C50 32.2386 52.2386 30 55 30H65" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/>
            </svg>
          }
          @case ('no-unpaid') {
            <!-- SVG document checké -->
            <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="60" cy="60" r="45" fill="#f1f5f9" />
              <path d="M40 30H70L85 45V90C85 92.2091 83.2091 94 81 94H40C37.7909 94 36 92.2091 36 90V34C36 31.7909 37.7909 30 40 30Z" stroke="#94a3b8" stroke-width="4" stroke-linejoin="round"/>
              <path d="M70 30V45H85" stroke="#94a3b8" stroke-width="4" stroke-linejoin="round"/>
              <path d="M55 65L62 72L75 55" stroke="#fbbf24" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          }
          @case ('no-users-found') {
            <!-- SVG utilisateurs vides -->
            <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="60" cy="60" r="45" fill="#f1f5f9" />
              <circle cx="50" cy="45" r="12" stroke="#94a3b8" stroke-width="4"/>
              <path d="M30 85C30 73.9543 38.9543 65 50 65H55" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
              <circle cx="75" cy="55" r="10" stroke="#cbd5e1" stroke-width="4"/>
              <path d="M65 85C65 76.7157 71.7157 70 80 70H85" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/>
              <path d="M75 35L85 45M85 35L75 45" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/>
            </svg>
          }
          @case ('no-audit-logs') {
            <!-- SVG presse-papier vide -->
            <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="60" cy="60" r="45" fill="#f1f5f9" />
              <rect x="40" y="35" width="40" height="55" rx="4" stroke="#94a3b8" stroke-width="4" stroke-linejoin="round"/>
              <path d="M50 35V30C50 27.2386 52.2386 25 55 25H65C67.7614 25 70 27.2386 70 30V35" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
              <path d="M50 55H70" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>
              <path d="M50 65H65" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>
              <circle cx="75" cy="75" r="10" fill="#fff" stroke="#fbbf24" stroke-width="3"/>
              <path d="M72 75H78" stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round"/>
            </svg>
          }
          @case ('no-blocks') {
            <!-- SVG aucun blocage -->
            <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="60" cy="60" r="45" fill="#f1f5f9" />
              <circle cx="60" cy="60" r="22" stroke="#94a3b8" stroke-width="4"/>
              <path d="M45 45L75 75" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
              <path d="M80 40L85 45M85 40L80 45" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/>
            </svg>
          }
          @case ('no-rooms') {
            <!-- SVG aucune salle -->
            <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="60" cy="60" r="45" fill="#f1f5f9" />
              <path d="M35 85V45C35 42.2386 37.2386 40 40 40H80C82.7614 40 85 42.2386 85 45V85" stroke="#94a3b8" stroke-width="4" stroke-linejoin="round"/>
              <path d="M25 85H95" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
              <path d="M55 40V85" stroke="#94a3b8" stroke-width="4"/>
              <path d="M70 65H73" stroke="#fbbf24" stroke-width="4" stroke-linecap="round"/>
            </svg>
          }
        }
      </div>
      
      <!-- TITRE -->
      <h3 class="text-xl font-semibold text-slate-800 mb-2">
        {{ customTitle() || config().title }}
      </h3>
      
      <!-- SOUS-TITRE -->
      <p class="text-slate-500 text-sm mb-6 max-w-xs mx-auto">
        {{ customSubtitle() || config().subtitle }}
      </p>
      
      <!-- CTA -->
      @if (showCta() && config().cta) {
        @if (config().cta!.route) {
          <a [routerLink]="config().cta!.route"
             class="inline-flex items-center justify-center px-6 py-2 rounded-lg bg-amber-500 text-white font-medium hover:bg-amber-600 transition-colors shadow-sm">
            {{ config().cta!.label }}
          </a>
        } @else {
          <button (click)="onAction()"
             class="inline-flex items-center justify-center px-6 py-2 rounded-lg bg-amber-500 text-white font-medium hover:bg-amber-600 transition-colors shadow-sm">
            {{ config().cta!.label }}
          </button>
        }
      }
      
      <!-- SECONDARY LINK -->
      @if (config().secondaryLink) {
        <a [routerLink]="config().secondaryLink!.route" class="text-sm text-slate-400 hover:text-slate-600 transition-colors mt-4 block">
          {{ config().secondaryLink!.label }}
        </a>
      }
      
    </div>
  `
})
export class EmptyStateComponent {
  type = input.required<EmptyStateType>();
  customTitle = input<string>();
  customSubtitle = input<string>();
  showCta = input<boolean>(true);
  
  action = output<void>();

  config = computed(() => EMPTY_STATE_CONFIGS[this.type()]);
  
  onAction() {
    this.action.emit();
  }
}
