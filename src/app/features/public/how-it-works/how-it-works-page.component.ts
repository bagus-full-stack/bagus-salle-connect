import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-how-it-works-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bg-white min-h-screen">
      
      <!-- HERO SECTION -->
      <section class="py-20 bg-slate-900 text-white text-center">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p class="text-amber-500 font-semibold tracking-wider uppercase text-sm mb-4">Guide d'utilisation</p>
          <h1 class="text-4xl md:text-5xl font-extrabold tracking-tight mb-6">Comment ça marche ?</h1>
          <p class="text-lg text-slate-300 max-w-2xl mx-auto mb-12">
            Réserver une salle de conférence n'a jamais été aussi simple. Découvrez notre processus en 4 étapes rapides et transparentes.
          </p>
          
          <!-- Step indicator -->
          <div class="flex items-center justify-center space-x-4 max-w-lg mx-auto">
            <div class="flex flex-col items-center">
              <div class="w-8 h-8 rounded-full bg-amber-500 text-slate-900 font-bold flex items-center justify-center">1</div>
            </div>
            <div class="flex-1 h-px bg-slate-700"></div>
            <div class="flex flex-col items-center">
              <div class="w-8 h-8 rounded-full bg-slate-700 text-white font-bold flex items-center justify-center">2</div>
            </div>
            <div class="flex-1 h-px bg-slate-700"></div>
            <div class="flex flex-col items-center">
              <div class="w-8 h-8 rounded-full bg-slate-700 text-white font-bold flex items-center justify-center">3</div>
            </div>
            <div class="flex-1 h-px bg-slate-700"></div>
            <div class="flex flex-col items-center">
              <div class="w-8 h-8 rounded-full bg-slate-700 text-white font-bold flex items-center justify-center">4</div>
            </div>
          </div>
        </div>
      </section>

      <!-- STEPS -->
      <div class="flex flex-col">
        @for (step of steps(); track step.title; let i = $index) {
          <section class="py-20" [class.bg-gray-50]="i % 2 === 1">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div class="grid lg:grid-cols-2 gap-12 items-center" [class.lg:grid-cols-2-reverse]="i % 2 === 0">
                
                <!-- Content order depends on parity -->
                <div [class.lg:order-last]="i % 2 === 0">
                  <p class="text-amber-600 font-semibold uppercase tracking-wider text-sm mb-2">Étape {{ i + 1 }}</p>
                  <h2 class="text-3xl font-extrabold text-gray-900 mb-6">{{ step.title }}</h2>
                  
                  <ul class="space-y-4 mb-8 text-gray-600">
                    @for (bullet of step.bullets; track bullet) {
                      <li class="flex items-start">
                        <svg class="w-5 h-5 text-amber-500 mt-0.5 mr-3 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                        </svg>
                        <span>{{ bullet }}</span>
                      </li>
                    }
                  </ul>

                  @if (step.detailCard) {
                    <div class="border-l-4 border-amber-500 bg-white p-4 rounded-r-md shadow-sm">
                      <p class="text-sm text-gray-700 font-medium">{{ step.detailCard }}</p>
                    </div>
                  }
                </div>

                <!-- Illustration (SVG injected via signal/data) -->
                <div class="flex justify-center" [class.lg:order-first]="i % 2 === 0">
                  <div class="w-full max-w-md" [innerHTML]="step.svg"></div>
                </div>

              </div>
            </div>
          </section>
        }
      </div>

      <!-- POLITIQUE ANNULATION -->
      <section class="py-16 bg-amber-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="text-center mb-10">
            <h2 class="text-3xl font-extrabold text-gray-900">Politique d'annulation</h2>
            <p class="mt-4 text-lg text-gray-600">Nous comprenons que les imprévus arrivent. Voici nos règles claires.</p>
          </div>

          <div class="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <!-- Gratuit -->
            <div class="bg-white rounded-xl shadow-sm border border-emerald-100 p-6 relative overflow-hidden">
              <div class="absolute top-0 right-0 p-4">
                <svg class="w-8 h-8 text-emerald-500 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <h3 class="text-xl font-bold text-emerald-800 mb-4 flex items-center gap-2">
                <span class="text-2xl">✅</span> Annulation Gratuite
              </h3>
              <p class="text-gray-600">
                Vous pouvez annuler sans aucun frais jusqu'à <strong class="text-gray-900">48 heures avant</strong> le début de votre réservation. Le montant prélevé vous sera intégralement remboursé sur votre moyen de paiement sous 5 à 7 jours ouvrés.
              </p>
            </div>

            <!-- Pénalité -->
            <div class="bg-white rounded-xl shadow-sm border border-red-100 p-6 relative overflow-hidden">
              <div class="absolute top-0 right-0 p-4">
                <svg class="w-8 h-8 text-red-500 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <h3 class="text-xl font-bold text-red-800 mb-4 flex items-center gap-2">
                <span class="text-2xl">❌</span> Pénalités Tardives
              </h3>
              <p class="text-gray-600">
                Moins de 48 heures avant l'événement, une pénalité de <strong class="text-gray-900">50% du montant total</strong> s'applique. Moins de 24 heures avant l'événement, la totalité de la réservation est due.
              </p>
            </div>
          </div>
          
          <p class="text-center text-xs text-gray-500 mt-8 max-w-2xl mx-auto">
            * Les remboursements sont traités automatiquement. Dans des cas exceptionnels de force majeure, veuillez contacter notre support technique pour étude de votre dossier.
          </p>
        </div>
      </section>

      <!-- FAQ ACCORDION -->
      <section class="py-20 bg-white">
        <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="text-center mb-12">
            <h2 class="text-3xl font-extrabold text-gray-900">Questions Fréquentes</h2>
          </div>
          
          <div class="space-y-4">
            @for (faq of faqItems(); track faq.question; let i = $index) {
              <div class="border border-gray-200 rounded-lg overflow-hidden">
                <button (click)="toggleFaq(i)" class="w-full flex justify-between items-center p-5 bg-white hover:bg-gray-50 transition-colors focus:outline-none">
                  <span class="text-left font-medium text-gray-900">{{ faq.question }}</span>
                  <svg class="w-5 h-5 text-gray-400 transition-transform duration-200 flex-shrink-0 ml-4" [class.rotate-180]="expandedFaq() === i" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                @if (expandedFaq() === i) {
                  <div class="p-5 pt-0 bg-white text-gray-600 animate-fadeIn text-sm">
                    {{ faq.answer }}
                  </div>
                }
              </div>
            }
          </div>
        </div>
      </section>

      <!-- CTA FINAL -->
      <section class="py-16 bg-slate-900 text-white text-center">
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 class="text-3xl font-bold mb-4">Prêt à organiser votre prochain événement ?</h2>
          <p class="text-slate-400 mb-8">Découvrez nos salles et vérifiez les disponibilités en temps réel.</p>
          <div class="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <a routerLink="/salles/disponibilite" class="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-slate-900 bg-amber-500 hover:bg-amber-400 transition-colors shadow-lg">
              Voir nos salles
            </a>
            <a routerLink="/auth/register" class="inline-flex items-center justify-center px-6 py-3 border border-slate-700 text-base font-medium rounded-md text-white hover:bg-slate-800 transition-colors">
              Créer un compte
            </a>
          </div>
          <p class="mt-6 text-sm text-slate-500">
            Déjà un compte ? <a routerLink="/auth/login" class="text-amber-500 hover:text-amber-400 font-medium">Connectez-vous</a>
          </p>
        </div>
      </section>

    </div>
  `
})
export class HowItWorksPageComponent {
  expandedFaq = signal<number | null>(0);

  toggleFaq(index: number) {
    if (this.expandedFaq() === index) {
      this.expandedFaq.set(null);
    } else {
      this.expandedFaq.set(index);
    }
  }

  steps = signal([
    {
      title: 'Choisissez votre salle',
      bullets: [
        'Explorez nos salles (Petit ou Grand format)',
        'Vérifiez la disponibilité en temps réel',
        'Consultez les équipements inclus'
      ],
      detailCard: 'Notre calendrier est synchronisé en temps réel, vous évitant tout risque de double réservation.',
      svg: `
        <svg class="w-full h-auto text-slate-200" viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="50" y="50" width="300" height="200" rx="12" fill="#f8fafc" stroke="#e2e8f0" stroke-width="4"/>
          <!-- Calendar header -->
          <rect x="50" y="50" width="300" height="40" fill="#f59e0b" rx="12" style="border-bottom-left-radius: 0; border-bottom-right-radius: 0;"/>
          <circle cx="90" cy="70" r="6" fill="#ffffff"/>
          <circle cx="110" cy="70" r="6" fill="#ffffff"/>
          <!-- Grid -->
          <rect x="70" y="110" width="60" height="60" rx="4" fill="#cbd5e1"/>
          <rect x="140" y="110" width="60" height="60" rx="4" fill="#cbd5e1"/>
          <rect x="210" y="110" width="60" height="60" rx="4" fill="#cbd5e1"/>
          <rect x="280" y="110" width="60" height="60" rx="4" fill="#cbd5e1"/>
          <rect x="70" y="180" width="60" height="60" rx="4" fill="#cbd5e1"/>
          <rect x="140" y="180" width="60" height="60" rx="4" fill="#3b82f6"/>
          <path d="M160 210L168 218L180 200" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
        </svg>
      `
    },
    {
      title: 'Soumettez votre demande',
      bullets: [
        'Connectez-vous à votre espace client',
        'Sélectionnez vos créneaux horaires',
        'Remplissez le formulaire de réservation'
      ],
      detailCard: 'Votre demande passe par différents statuts : PENDING → APPROVED → CONFIRMED.',
      svg: `
        <svg class="w-full h-auto text-slate-200" viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="80" y="40" width="240" height="220" rx="8" fill="#ffffff" stroke="#e2e8f0" stroke-width="4"/>
          <!-- Lines -->
          <rect x="100" y="70" width="120" height="12" rx="6" fill="#cbd5e1"/>
          <rect x="100" y="100" width="200" height="8" rx="4" fill="#f1f5f9"/>
          <rect x="100" y="120" width="200" height="8" rx="4" fill="#f1f5f9"/>
          <rect x="100" y="140" width="150" height="8" rx="4" fill="#f1f5f9"/>
          <!-- Status pills -->
          <rect x="100" y="180" width="60" height="24" rx="12" fill="#fef3c7" stroke="#f59e0b" stroke-width="2"/>
          <path d="M125 192h10" stroke="#d97706" stroke-width="2" stroke-linecap="round"/>
          <!-- Button -->
          <rect x="100" y="220" width="200" height="30" rx="6" fill="#0f172a"/>
          <path d="M190 235h20" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
        </svg>
      `
    },
    {
      title: 'Obtenez l\'approbation',
      bullets: [
        'Nos équipes examinent votre demande (24h max)',
        'Réception d\'un email d\'approbation',
        'Lien de paiement sécurisé généré'
      ],
      detailCard: 'Les demandes sont validées manuellement par nos administrateurs pour garantir un service de qualité.',
      svg: `
        <svg class="w-full h-auto text-slate-200" viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M50 80h300v140H50V80z" fill="#f8fafc" stroke="#e2e8f0" stroke-width="4"/>
          <path d="M50 80l150 80l150-80" stroke="#e2e8f0" stroke-width="4" stroke-linejoin="round"/>
          <circle cx="200" cy="160" r="30" fill="#22c55e" stroke="#ffffff" stroke-width="6"/>
          <path d="M185 160l10 10l20-20" stroke="#ffffff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `
    },
    {
      title: 'Payez et profitez',
      bullets: [
        'Réglez le montant en ligne',
        'Recevez votre facture automatiquement',
        'Accédez à la salle le jour J'
      ],
      detailCard: 'Une fois le paiement validé, la réservation passe au statut CONFIRMED. Elle est définitive.',
      svg: `
        <svg class="w-full h-auto text-slate-200" viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- Card 1 -->
          <rect x="60" y="60" width="130" height="80" rx="8" fill="#1e293b"/>
          <rect x="80" y="80" width="20" height="15" rx="2" fill="#cbd5e1"/>
          <!-- Card 2 -->
          <rect x="210" y="60" width="130" height="80" rx="8" fill="#3b82f6"/>
          <rect x="230" y="80" width="20" height="15" rx="2" fill="#ffffff"/>
          <!-- Checkmark large -->
          <circle cx="200" cy="210" r="40" fill="#f59e0b"/>
          <path d="M180 210l15 15l25-30" stroke="#ffffff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `
    }
  ]);

  faqItems = signal([
    {
      question: 'Quels sont les moyens de paiement acceptés ?',
      answer: 'Nous acceptons les cartes bancaires (Visa, MasterCard) et le paiement en espèces sur place pour certaines organisations partenaires.'
    },
    {
      question: 'Puis-je modifier ma réservation après confirmation ?',
      answer: 'Toute modification de date ou d\'heure nécessite d\'annuler la réservation existante (selon nos conditions d\'annulation) et d\'en créer une nouvelle.'
    },
    {
      question: 'Les salles sont-elles équipées pour la visioconférence ?',
      answer: 'Oui, toutes nos salles disposent d\'écrans connectés, de matériel de sonorisation et d\'une connexion Wi-Fi haut débit.'
    },
    {
      question: 'Que se passe-t-il si mon paiement échoue ?',
      answer: 'Votre réservation reste au statut "APPROUVÉE" pendant 24 heures. Vous pouvez retenter le paiement depuis votre Espace Client. Passé ce délai, le créneau est libéré.'
    },
    {
      question: 'Y a-t-il un nombre minimum d\'heures de réservation ?',
      answer: 'La durée minimale de réservation est de 2 heures consécutives.'
    },
    {
      question: 'Comment obtenir ma facture ?',
      answer: 'La facture est générée automatiquement après validation du paiement. Vous pouvez la télécharger à tout moment depuis la section "Factures" de votre Espace Client.'
    }
  ]);
}
