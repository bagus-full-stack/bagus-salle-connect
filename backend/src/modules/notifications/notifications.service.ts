import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import Mailjet from 'node-mailjet';
import * as nodemailer from 'nodemailer';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private mailjet = Mailjet.apiConnect(
    this.config.get('mailjet.apiKey') || 'mock-key',
    this.config.get('mailjet.secretKey') || 'mock-secret'
  );

  constructor(private config: ConfigService, private prisma: PrismaService) {}

  private generateEmailLayout(accentColor: string, body: string): string {
    const year = new Date().getFullYear();
    const frontendUrl = this.config.get<string>('FRONTEND_URL') || 'http://localhost:3000';

    return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width">
    <style>
      /* Reset + styles inline pour compatibilité email */
      body { font-family: Arial, sans-serif; margin: 0; background: #f5f5f5; }
      .container { max-width: 600px; margin: 0 auto; background: white; }
      .header { background: #1E2A3A; padding: 24px; text-align: center; }
      .accent { height: 4px; background: ${accentColor}; }
      .body { padding: 40px; }
      .footer { background: #f8f9fa; padding: 24px; font-size: 12px; color: #6b7280; text-align: center; }
      .btn { display: inline-block; padding: 14px 28px; border-radius: 8px;
             text-decoration: none; font-weight: bold; color: white; }
      .summary-table { width: 100%; border-collapse: collapse; margin-top: 20px; margin-bottom: 20px; }
      .summary-table td { padding: 10px; border-bottom: 1px solid #e5e7eb; }
      .box { padding: 16px; border-radius: 8px; margin-top: 20px; margin-bottom: 20px; }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <span style="color: white; font-size: 24px; font-weight: bold;">SallesConnect</span>
      </div>
      <div class="accent"></div>
      <div class="body">${body}</div>
      <div class="footer">
        © ${year} SallesConnect. Tous droits réservés.<br>
        <a href="${frontendUrl}/mon-espace/profil" style="color: #4f46e5;">Gérer mes notifications</a> |
        <a href="${frontendUrl}/politique-confidentialite" style="color: #4f46e5;">Politique de confidentialité</a>
      </div>
    </div>
  </body>
  </html>
    `;
  }

    private async send(to: string, subject: string, html: string, text: string) {
    try {
      const fromEmail = this.config.get<string>('mailjet.fromEmail') || 'noreply@sallesconnect.com';
      const fromName = this.config.get<string>('mailjet.fromName') || 'SallesConnect';
      const apiKey = this.config.get<string>('mailjet.apiKey');

      if (apiKey && apiKey !== 'mock-key' && apiKey !== 'test') {
        // Mode Production (Mailjet)
        await this.mailjet.post('send', { version: 'v3.1' }).request({
          Messages: [{
            From: {
              Email: fromEmail,
              Name: fromName
            },
            To: [{ Email: to }],
            Subject: subject,
            HTMLPart: html,
            TextPart: text
          }]
        });
        this.logger.log(`Email envoyé via Mailjet à ${to} : ${subject}`);
      } else {
        // Mode Développement (MailHog via Nodemailer)
        const transporter = nodemailer.createTransport({
          host: 'localhost',
          port: 1025,
          ignoreTLS: true,
        });

        await transporter.sendMail({
          from: `"${fromName}" <${fromEmail}>`,
          to,
          subject,
          text,
          html,
        });
        this.logger.log(`Email envoyé via MailHog à ${to} : ${subject}`);
      }
    } catch (error) {
      this.logger.error(`Échec envoi email à ${to}`, error);
    }
  }

  private formatXOF(amount: number): string {
    return new Intl.NumberFormat('fr-FR').format(amount) + ' XOF';
  }

  private formatDate(date: Date): string {
    return new Intl.DateTimeFormat('fr-FR', {
      year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }).format(date);
  }

  // EMAIL 1 - Réservation APPROUVÉE
  async sendApprovalEmail(userEmail: string, user: any, reservation: any) {
    const subject = `✅ Votre réservation ${reservation.reference} a été approuvée`;
    const frontendUrl = this.config.get<string>('FRONTEND_URL') || 'http://localhost:3000';
    const expiresDate = new Date(reservation.expiresAt);

    const body = `
      <h2 style="color: #1f2937;">Bonjour ${user.firstName},</h2>
      <p><strong>✅ Votre demande a été approuvée !</strong></p>
      
      <table class="summary-table">
        <tr><td>Référence</td><td><strong>${reservation.reference}</strong></td></tr>
        <tr><td>Dates</td><td>${this.formatDate(reservation.startDate)} - ${this.formatDate(reservation.endDate)}</td></tr>
        <tr><td>Montant total</td><td><strong>${this.formatXOF(reservation.totalAmount)}</strong></td></tr>
      </table>

      <div class="box" style="background-color: #fffbeb; border: 1px solid #f59e0b; color: #b45309;">
        <strong>ACTION REQUISE :</strong><br>
        Confirmez votre réservation avant le ${this.formatDate(expiresDate)}. Passé ce délai, elle sera automatiquement annulée.
      </div>

      <div style="text-align: center; margin-top: 30px;">
        <a href="${frontendUrl}/mon-espace/reservation/${reservation.id}" class="btn" style="background-color: #10b981;">Confirmer ma réservation</a>
      </div>

      <p style="font-size: 14px; color: #6b7280; margin-top: 30px;">
        Note : l'annulation est gratuite jusqu'à 24h avant le début de la réservation.
      </p>
    `;

    const html = this.generateEmailLayout('#10b981', body);
    const text = `Bonjour ${user.firstName},\nVotre demande de réservation ${reservation.reference} a été approuvée.\nVeuillez confirmer avant le ${this.formatDate(expiresDate)}.`;

    await this.send(userEmail, subject, html, text);
  }

  // EMAIL 2 - Réservation REJETÉE
  async sendRejectionEmail(userEmail: string, user: any, reservation: any, reason: string) {
    const subject = `❌ Votre demande ${reservation.reference} n'a pas été retenue`;
    const frontendUrl = this.config.get<string>('FRONTEND_URL') || 'http://localhost:3000';

    const body = `
      <h2 style="color: #1f2937;">Bonjour ${user.firstName},</h2>
      <p><strong>❌ Votre demande n'a pas été retenue.</strong></p>
      
      <table class="summary-table">
        <tr><td>Référence</td><td><strong>${reservation.reference}</strong></td></tr>
        <tr><td>Dates</td><td>${this.formatDate(reservation.startDate)} - ${this.formatDate(reservation.endDate)}</td></tr>
      </table>

      <div class="box" style="background-color: #fef2f2; border: 1px solid #ef4444; color: #b91c1c;">
        <strong>Motif du rejet :</strong><br>
        ${reason}
      </div>

      <p>Note : Aucun montant n'a été prélevé sur votre compte.</p>

      <div style="text-align: center; margin-top: 30px;">
        <a href="${frontendUrl}/" class="btn" style="background-color: #1E2A3A;">Faire une nouvelle demande</a>
      </div>
    `;

    const html = this.generateEmailLayout('#ef4444', body);
    const text = `Bonjour ${user.firstName},\nVotre demande ${reservation.reference} a été rejetée.\nMotif : ${reason}`;

    await this.send(userEmail, subject, html, text);
  }

  // EMAIL 3 - Rejet AUTOMATIQUE
  async sendAutoRejectionEmail(userEmail: string, user: any, reservation: any) {
    const subject = `⏰ Votre demande ${reservation.reference} a expiré automatiquement`;
    const frontendUrl = this.config.get<string>('FRONTEND_URL') || 'http://localhost:3000';

    const body = `
      <h2 style="color: #1f2937;">Bonjour ${user.firstName},</h2>
      <p><strong>⏰ Délai d'approbation dépassé.</strong></p>
      
      <div class="box" style="background-color: #fff7ed; border: 1px solid #f97316; color: #c2410c;">
        Votre demande de réservation a automatiquement expiré car le délai d'approbation de 7 jours a été dépassé.
      </div>

      <table class="summary-table">
        <tr><td>Soumise le</td><td>${this.formatDate(reservation.createdAt)}</td></tr>
        <tr><td>Expirée le</td><td>${this.formatDate(reservation.expiresAt)}</td></tr>
      </table>

      <p>Si vous souhaitez toujours réserver, vous pouvez soumettre une nouvelle demande ou nous contacter par téléphone.</p>

      <div style="text-align: center; margin-top: 30px;">
        <a href="${frontendUrl}/" class="btn" style="background-color: #1E2A3A;">Réserver à nouveau</a>
      </div>
    `;

    const html = this.generateEmailLayout('#f97316', body);
    const text = `Bonjour ${user.firstName},\nVotre demande ${reservation.reference} a expiré automatiquement.`;

    await this.send(userEmail, subject, html, text);
  }

  // EMAIL 4 - Relance paiement IMPAYÉ (J+1)
  async sendFirstPaymentReminder(userEmail: string, user: any, invoice: any, reservation: any) {
    const subject = `💳 Rappel : votre facture ${invoice.invoiceNumber} est en attente`;
    const frontendUrl = this.config.get<string>('FRONTEND_URL') || 'http://localhost:3000';

    const body = `
      <h2 style="color: #1f2937;">Bonjour ${user.firstName},</h2>
      <p><strong>Rappel 1/2 — J+1</strong></p>
      
      <p>Sauf erreur ou omission de notre part, votre facture est actuellement en attente de paiement.</p>

      <table class="summary-table">
        <tr><td>Facture n°</td><td><strong>${invoice.invoiceNumber}</strong></td></tr>
        <tr><td>Réservation</td><td>${reservation.reference}</td></tr>
        <tr><td>Montant à payer</td><td><strong>${this.formatXOF(invoice.totalTtc)}</strong></td></tr>
      </table>

      <div class="box" style="background-color: #fffbeb; border: 1px solid #f59e0b; color: #b45309;">
        <strong>Attention :</strong> La prochaine relance sera envoyée dans 6 jours.
      </div>

      <div style="text-align: center; margin-top: 30px;">
        <a href="${frontendUrl}/mon-espace/factures" class="btn" style="background-color: #10b981;">Voir ma facture</a>
      </div>
    `;

    const html = this.generateEmailLayout('#f59e0b', body);
    const text = `Bonjour ${user.firstName},\nVotre facture ${invoice.invoiceNumber} est en attente de paiement de ${this.formatXOF(invoice.totalTtc)}.`;

    await this.send(userEmail, subject, html, text);
  }

  // EMAIL 5 - Relance IMPAYÉ (J+7)
  async sendSecondPaymentReminder(userEmail: string, user: any, invoice: any, reservation: any) {
    const subject = `🔴 URGENT : Dernière relance avant blocage de votre compte`;
    const frontendUrl = this.config.get<string>('FRONTEND_URL') || 'http://localhost:3000';
    const adminEmail = this.config.get<string>('ADMIN_EMAIL') || 'admin@sallesconnect.com';

    const body = `
      <h2 style="color: #1f2937;">Bonjour ${user.firstName},</h2>
      
      <div style="background-color: #ef4444; color: white; padding: 12px; text-align: center; font-weight: bold; font-size: 18px; border-radius: 4px;">
        DERNIÈRE RELANCE (2/2)
      </div>
      
      <p>Malgré notre précédente relance, votre facture <strong>${invoice.invoiceNumber}</strong> de <strong>${this.formatXOF(invoice.totalTtc)}</strong> reste impayée.</p>

      <div class="box" style="background-color: #fef2f2; border: 1px solid #ef4444; color: #b91c1c;">
        <strong>Sans régularisation sous 48h, votre compte sera automatiquement bloqué.</strong>
        <ul style="margin-top: 10px;">
          <li>Annulation de vos réservations futures</li>
          <li>Impossibilité de réserver de nouvelles salles</li>
          <li>Accès restreint à votre espace</li>
        </ul>
      </div>

      <p>Veuillez nous contacter de toute urgence à <strong>${adminEmail}</strong> si vous rencontrez des difficultés.</p>

      <div style="text-align: center; margin-top: 30px;">
        <a href="${frontendUrl}/mon-espace/factures" class="btn" style="background-color: #ef4444;">Régulariser maintenant</a>
      </div>
    `;

    const html = this.generateEmailLayout('#ef4444', body);
    const text = `Bonjour ${user.firstName},\nDERNIÈRE RELANCE pour la facture ${invoice.invoiceNumber}. Sans régularisation sous 48h, votre compte sera bloqué.`;

    await this.send(userEmail, subject, html, text);
  }

  // EMAIL 6 - Validation paiement CHÈQUE
  async sendChequeValidatedEmail(userEmail: string, user: any, invoice: any, reservation: any) {
    const subject = `✅ Votre paiement par chèque a été validé - ${invoice.invoiceNumber}`;
    const frontendUrl = this.config.get<string>('FRONTEND_URL') || 'http://localhost:3000';

    const body = `
      <h2 style="color: #1f2937;">Bonjour ${user.firstName},</h2>
      <p><strong>✅ Bonne nouvelle, votre paiement par chèque a été validé !</strong></p>
      
      <table class="summary-table">
        <tr><td>Facture n°</td><td><strong>${invoice.invoiceNumber}</strong></td></tr>
        <tr><td>Réservation</td><td>${reservation.reference}</td></tr>
        <tr><td>Montant réglé</td><td><strong>${this.formatXOF(invoice.totalTtc)}</strong></td></tr>
        <tr><td>Statut</td><td><span style="color: #10b981; font-weight: bold;">PAYÉ</span></td></tr>
      </table>

      <p style="font-size: 14px; color: #6b7280;">
        Pour des raisons de sécurité et de conformité RGPD, les documents justificatifs de votre chèque seront supprimés de nos serveurs d'ici 90 jours.
      </p>

      <div class="box" style="background-color: #f3f4f6; border: 1px solid #d1d5db; color: #374151;">
        <strong>Que prévoir le jour J :</strong>
        <ul style="margin-top: 10px;">
          <li>Présentez-vous 15 min en avance</li>
          <li>Apportez une pièce d'identité</li>
          <li>Munissez-vous de votre référence de réservation</li>
        </ul>
      </div>

      <div style="text-align: center; margin-top: 30px;">
        <a href="${frontendUrl}/mon-espace/factures" class="btn" style="background-color: #10b981;">Télécharger ma facture PDF</a>
      </div>
    `;

    const html = this.generateEmailLayout('#10b981', body);
    const text = `Bonjour ${user.firstName},\nVotre paiement par chèque pour la facture ${invoice.invoiceNumber} a été validé.`;

    await this.send(userEmail, subject, html, text);
  }

  // EMAIL ADMIN - Nouveau chèque à valider
  async notifyAdminNewCheque(invoice: any, reservation: any) {
    const subject = `[SallesConnect Admin] Nouveau chèque à valider - ${invoice.invoiceNumber}`;
    const replyToEmail = this.config.get<string>('ADMIN_EMAIL') || 'admin@sallesconnect.com';
    const frontendUrl = this.config.get<string>('FRONTEND_URL') || 'http://localhost:3000';

    const body = `
      <h2 style="color: #1f2937;">Nouveau chèque en attente</h2>
      
      <table class="summary-table">
        <tr><td>Facture</td><td><strong>${invoice.invoiceNumber}</strong></td></tr>
        <tr><td>Réservation</td><td>${reservation.reference}</td></tr>
        <tr><td>Client</td><td>${reservation.user?.firstName} ${reservation.user?.lastName}</td></tr>
        <tr><td>Montant</td><td><strong>${this.formatXOF(invoice.totalTtc)}</strong></td></tr>
      </table>

      <div style="text-align: center; margin-top: 30px;">
        <a href="${frontendUrl}/admin/paiements" class="btn" style="background-color: #1E2A3A;">Voir les paiements en attente</a>
      </div>
    `;

    const html = this.generateEmailLayout('#1E2A3A', body);
    const text = `Nouveau chèque à valider pour la facture ${invoice.invoiceNumber} (Montant: ${this.formatXOF(invoice.totalTtc)})`;

    await this.send(replyToEmail, subject, html, text);
  }

  async sendTestEmail(adminEmail: string) {
    const subject = `[Test] Configuration des emails SallesConnect`;
    const body = `
      <h2 style="color: #1f2937;">Bonjour,</h2>
      <p>Ceci est un e-mail de test pour vérifier la configuration du service d'envoi SallesConnect.</p>
      <div style="text-align: center; margin-top: 30px;">
        <p>✅ Tout fonctionne correctement.</p>
      </div>
    `;
    const html = this.generateEmailLayout('#10b981', body);
    const text = `Bonjour,\n\nCeci est un e-mail de test SallesConnect. Tout fonctionne correctement.`;
    await this.send(adminEmail, subject, html, text);
  }

  async sendVerificationEmail(to: string, firstName: string, otp: string): Promise<void> {
    const subject = `[SallesConnect] Vérifiez votre adresse email`;
    const frontendUrl = this.config.get<string>('FRONTEND_URL') || 'http://localhost:4200';
    
    const body = `
      <p>Bonjour ${firstName},</p>
      <p>Merci de vous être inscrit sur SallesConnect.</p>
      <p>Votre code de vérification est :</p>
      <div style="text-align:center; margin: 30px 0;">
        <span style="
          font-size: 36px;
          font-weight: bold;
          letter-spacing: 12px;
          color: #1E2A3A;
          background: #F8F9FA;
          padding: 15px 25px;
          border-radius: 8px;
          border: 2px solid #E5E7EB;
        ">${otp}</span>
      </div>
      <p style="color: #6B7280; font-size: 14px;">
        Ce code est valable <strong>24 heures</strong>.<br>
        Si vous n'avez pas créé de compte, ignorez cet email.
      </p>
      <div style="text-align: center;">
        <a href="${frontendUrl}/auth/verify-email?email=${encodeURIComponent(to)}"
           style="
             display: inline-block;
             background: #F5A623;
             color: white;
             padding: 14px 28px;
             border-radius: 8px;
             text-decoration: none;
             font-weight: bold;
             margin-top: 10px;
           ">
          Vérifier mon email
        </a>
      </div>
    `;
    
    const text = `Bonjour ${firstName},\nMerci de vous être inscrit sur SallesConnect.\nVotre code de vérification est : ${otp}`;
    await this.send(to, subject, this.generateEmailLayout('#22C55E', body), text);
  }

  async sendPasswordResetEmail(to: string, firstName: string, resetUrl: string): Promise<void> {
    const subject = `[SallesConnect] Réinitialisation de votre mot de passe`;
    
    const body = `
      <p>Bonjour ${firstName},</p>
      <p>Vous avez demandé la réinitialisation de votre mot de passe.</p>
      <p>Cliquez sur le bouton ci-dessous pour créer un nouveau mot de passe :</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${resetUrl}"
           style="
             display: inline-block;
             background: #1E2A3A;
             color: white;
             padding: 14px 28px;
             border-radius: 8px;
             text-decoration: none;
             font-weight: bold;
           ">
          Réinitialiser mon mot de passe
        </a>
      </div>
      <p style="color: #6B7280; font-size: 14px;">
        Ce lien est valable <strong>1 heure</strong>.<br>
        Si vous n'avez pas fait cette demande, ignorez cet email.<br>
        Votre mot de passe ne sera pas modifié.
      </p>
      <p style="color: #EF4444; font-size: 12px;">
        ⚠️ Ne partagez jamais ce lien avec quelqu'un d'autre.
      </p>
    `;
    
    const text = `Bonjour ${firstName},\nVous avez demandé la réinitialisation de votre mot de passe.\nLien : ${resetUrl}`;
    await this.send(to, subject, this.generateEmailLayout('#3B82F6', body), text);
  }
}
