import { Component, inject, signal, computed, ChangeDetectionStrategy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-gdpr-confirmation-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen bg-gray-50 flex flex-col py-12 sm:px-6 lg:px-8">
      <div class="sm:mx-auto sm:w-full sm:max-w-3xl">
        <div class="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          
          <!-- VARIANT EXPORT -->
          @if (requestType() === 'EXPORT') {
            <div class="text-center mb-8">
              <div class="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-blue-100 mb-4">
                <svg class="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 11v6m0 0l-3-3m3 3l3-3" />
                </svg>
              </div>
              <h2 class="text-3xl font-extrabold text-gray-900">Demande d'export enregistrée</h2>
              <div class="mt-4 flex items-center justify-center gap-2">
                <span class="text-sm text-gray-500">Référence :</span>
                <code class="px-2 py-1 bg-gray-100 rounded font-mono text-gray-800 text-sm">{{ reference() }}</code>
                <button (click)="copyReference()" class="text-blue-600 hover:text-blue-800" title="Copier">
                  <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                  </svg>
                </button>
              </div>
            </div>

            <!-- Timeline -->
            <div class="relative border-l-2 border-gray-200 ml-4 mb-8">
              <!-- Step 1 -->
              <div class="mb-8 ml-6">
                <span class="absolute flex items-center justify-center w-6 h-6 bg-green-500 rounded-full -left-3 ring-4 ring-white">
                  <svg class="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                  </svg>
                </span>
                <h3 class="font-bold text-gray-900">Demande reçue</h3>
                <p class="text-sm text-gray-500">Votre demande a été enregistrée avec succès.</p>
              </div>
              <!-- Step 2 -->
              <div class="mb-8 ml-6">
                <span class="absolute flex items-center justify-center w-6 h-6 bg-blue-500 rounded-full -left-3 ring-4 ring-white">
                  <svg class="w-4 h-4 text-white animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </span>
                <h3 class="font-bold text-blue-700">Génération en cours</h3>
                <p class="text-sm text-gray-500">Nous compilons actuellement vos données (généralement prêt en moins de 24h).</p>
              </div>
              <!-- Step 3 -->
              <div class="ml-6">
                <span class="absolute flex items-center justify-center w-6 h-6 bg-gray-200 rounded-full -left-3 ring-4 ring-white">
                </span>
                <h3 class="font-medium text-gray-500">Prêt au téléchargement</h3>
                <p class="text-sm text-gray-400">Vous recevrez un email contenant le lien sécurisé.</p>
              </div>
            </div>

            <div class="bg-blue-50 p-6 rounded-xl mb-8 border border-blue-100">
              <h4 class="font-bold text-blue-900 mb-3">Ce qui sera inclus dans l'export :</h4>
              <ul class="space-y-2 text-sm text-blue-800">
                <li class="flex items-center gap-2">
                  <svg class="w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" /></svg>
                  Informations du profil et coordonnées
                </li>
                <li class="flex items-center gap-2">
                  <svg class="w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" /></svg>
                  Historique complet des réservations
                </li>
                <li class="flex items-center gap-2">
                  <svg class="w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" /></svg>
                  Factures et reçus de paiement
                </li>
              </ul>
              <p class="mt-4 text-xs font-semibold text-blue-700">Format : JSON + PDF</p>
            </div>

            <p class="text-xs text-gray-400 text-center mb-8">
              Conformément à l'article 20 du RGPD (Droit à la portabilité des données).
            </p>

            <div class="flex flex-col sm:flex-row gap-4 justify-center">
              <button class="inline-flex items-center justify-center px-4 py-2 border border-blue-600 text-sm font-medium rounded-md text-blue-600 bg-white hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                <svg class="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                Renvoyer la confirmation
              </button>
              <a routerLink="/mon-espace/profil" class="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-slate-900 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900">
                Retour au profil
              </a>
            </div>
          }

          <!-- VARIANT DELETE -->
          @if (requestType() === 'DELETE') {
            <div class="text-center mb-8">
              <div class="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-slate-100 mb-4">
                <svg class="h-8 w-8 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <p class="text-sm font-semibold text-red-600 uppercase tracking-wider mb-2">Demande de suppression enregistrée</p>
              <h2 class="text-3xl font-extrabold text-gray-900">Processus d'effacement initié</h2>
            </div>

            <div class="bg-amber-50 border-l-4 border-amber-400 p-4 mb-8">
              <div class="flex">
                <div class="flex-shrink-0">
                  <svg class="h-5 w-5 text-amber-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
                  </svg>
                </div>
                <div class="ml-3">
                  <p class="text-sm text-amber-700">
                    Votre compte reste actif pendant <strong>30 jours</strong>. Passé le <strong class="font-bold">{{ deletionDate() | date:'dd/MM/yyyy' }}</strong>, vos données seront définitivement supprimées.
                  </p>
                  <p class="mt-2">
                    <button (click)="cancelDeletion()" class="text-sm font-medium text-amber-700 underline hover:text-amber-600">
                      Annuler ma demande de suppression
                    </button>
                  </p>
                </div>
              </div>
            </div>

            <!-- Timeline (4 steps) -->
            <div class="relative border-l-2 border-gray-200 ml-4 mb-8">
              <div class="mb-6 ml-6">
                <span class="absolute flex items-center justify-center w-6 h-6 bg-green-500 rounded-full -left-3 ring-4 ring-white">
                  <svg class="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                  </svg>
                </span>
                <h3 class="font-bold text-gray-900">Demande enregistrée</h3>
              </div>
              <div class="mb-6 ml-6">
                <span class="absolute flex items-center justify-center w-6 h-6 bg-blue-500 rounded-full -left-3 ring-4 ring-white">
                  <svg class="w-4 h-4 text-white animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </span>
                <h3 class="font-bold text-blue-700">Période de rétractation (30 jours)</h3>
                <p class="text-sm text-gray-500">Vous pouvez annuler la suppression en vous reconnectant.</p>
              </div>
              <div class="mb-6 ml-6">
                <span class="absolute flex items-center justify-center w-6 h-6 bg-gray-200 rounded-full -left-3 ring-4 ring-white"></span>
                <h3 class="font-medium text-gray-500">Suppression des données</h3>
              </div>
              <div class="ml-6">
                <span class="absolute flex items-center justify-center w-6 h-6 bg-gray-200 rounded-full -left-3 ring-4 ring-white"></span>
                <h3 class="font-medium text-gray-500">Anonymisation des archives légales</h3>
              </div>
            </div>

            @if (hasActiveReservations()) {
              <div class="bg-red-50 border border-red-200 p-4 rounded-lg mb-8">
                <h4 class="font-bold text-red-800 flex items-center gap-2">
                  <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                  Vous avez {{ activeReservationsCount() }} réservation(s) active(s)
                </h4>
                <p class="text-sm text-red-700 mt-2">
                  Elles seront annulées automatiquement lors de la suppression définitive. Les éventuelles pénalités financières d'annulation sont levées dans le cadre de l'exercice de votre droit à l'oubli.
                </p>
              </div>
            }

            <h3 class="text-lg font-bold text-gray-900 mb-4">Impact sur vos données</h3>
            <div class="bg-white border border-gray-200 rounded-lg overflow-hidden mb-8 shadow-sm">
              <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-6 py-3 text-left text-xs font-medium text-red-600 uppercase tracking-wider w-1/2">Supprimé définitivement</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/2">Conservé (Anonymisé)</th>
                  </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                  <tr>
                    <td class="px-6 py-4 text-sm text-gray-700">Identité (Nom, Prénom, Email)</td>
                    <td class="px-6 py-4 text-sm text-gray-500">Factures (obligations comptables légales)</td>
                  </tr>
                  <tr>
                    <td class="px-6 py-4 text-sm text-gray-700">Mots de passe & tokens d'accès</td>
                    <td class="px-6 py-4 text-sm text-gray-500">Statistiques d'occupation des salles</td>
                  </tr>
                  <tr>
                    <td class="px-6 py-4 text-sm text-gray-700">Moyens de paiement enregistrés</td>
                    <td class="px-6 py-4 text-sm text-gray-500"></td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p class="text-xs text-gray-400 text-center mb-8">
              Conformément à l'article 17 du RGPD (Droit à l'effacement / Droit à l'oubli).
            </p>

            <div class="flex justify-center">
              <a routerLink="/" class="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-slate-900 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900">
                Retourner à l'accueil
              </a>
            </div>
          }
        </div>
      </div>
    </div>
  `
})
export class GdprConfirmationPageComponent implements OnInit {
  route = inject(ActivatedRoute);
  router = inject(Router);

  requestType = signal<'EXPORT' | 'DELETE'>('EXPORT');
  reference = signal('REQ-' + Math.random().toString(36).substring(2, 8).toUpperCase());
  
  hasActiveReservations = signal(true);
  activeReservationsCount = signal(2);
  
  deletionDate = computed(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d;
  });

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['type'] === 'DELETE') {
        this.requestType.set('DELETE');
      } else {
        this.requestType.set('EXPORT');
      }
    });
  }

  copyReference() {
    navigator.clipboard.writeText(this.reference());
    // Could add toast here
  }

  cancelDeletion() {
    // userService.cancelGdprRequest()
    this.router.navigate(['/mon-espace/profil']);
  }
}
