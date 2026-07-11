import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class SchedulerService {
  private readonly logger = new Logger(SchedulerService.name);
  private readonly cronStatus = new Map<string, any>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService
  ) {}

  getCronStatus() {
    return Array.from(this.cronStatus.values());
  }

  private updateStatus(jobName: string, status: 'SUCCESS' | 'ERROR', count: number, error?: string) {
    this.cronStatus.set(jobName, {
      jobName,
      lastRun: new Date(),
      status,
      count,
      error
    });
  }

  // JOB 1: Rejet automatique
  @Cron('0 6 * * *', { name: 'auto-reject-expired' })
  async autoRejectExpiredReservations() {
    this.logger.log('Lancement job: autoRejectExpiredReservations');
    try {
      const expiredReservations = await this.prisma.reservation.findMany({
        where: {
          status: 'PENDING_APPROVAL',
          expiresAt: { lt: new Date() }
        },
        include: { user: true }
      });

      for (const res of expiredReservations) {
        await this.prisma.reservation.update({
          where: { id: res.id },
          data: {
            status: 'REJECTED',
            rejectionReason: "Délai d'approbation de 7 jours dépassé"
          }
        });

        await this.prisma.auditLog.create({
          data: {
            userId: null, // SYSTEM
            isSystem: true,
            action: 'RESERVATION_REJECTED' as any, // Mapped AuditAction
            targetType: 'Reservation',
            targetId: res.id,
            details: "Rejet automatique : délai d'approbation dépassé"
          }
        });
        
        await this.notifications.sendAutoRejectionEmail(res.user.email, res.user, res);
      }

      this.logger.log(`Job auto-reject : ${expiredReservations.length} réservations rejetées`);
      this.updateStatus('auto-reject-expired', 'SUCCESS', expiredReservations.length);
    } catch (error: any) {
      this.logger.error('Erreur job auto-reject', error.stack);
      this.updateStatus('auto-reject-expired', 'ERROR', 0, error.message);
    }
  }

  // JOB 2: Relances impayés
  @Cron('0 7 * * *', { name: 'unpaid-reminders' })
  async sendUnpaidReminders() {
    this.logger.log('Lancement job: sendUnpaidReminders');
    try {
      const settings = await this.prisma.systemSettings.findFirst() || {
        firstReminderDays: 1,
        secondReminderDays: 7,
        maxReminders: 2
      };

      const now = new Date();
      let processedCount = 0;

      // PREMIÈRE RELANCE (J+1)
      const dayBefore = new Date(now);
      dayBefore.setDate(dayBefore.getDate() - 1);

      const firstReminders = await this.prisma.invoice.findMany({
        where: {
          paymentMethod: 'SUR_PLACE',
          paymentStatus: 'PENDING',
          reservation: { endDate: { lt: dayBefore } },
          reminderCount: 0
        },
        include: { reservation: { include: { user: true } } }
      });

      for (const invoice of firstReminders) {
        await this.prisma.invoice.update({
          where: { id: invoice.id },
          data: {
            reminderCount: 1,
            lastReminderAt: now
          }
        });

        await this.prisma.auditLog.create({
          data: {
            isSystem: true,
            action: 'USER_CREATED' as any, // Hack: no UNPAID_REMINDER_SENT in schema
            targetType: 'Invoice',
            targetId: invoice.id,
            details: 'Première relance envoyée'
          }
        });
        await this.notifications.sendFirstPaymentReminder(invoice.reservation.user.email, invoice.reservation.user, invoice, invoice.reservation);
        processedCount++;
      }

      // DEUXIÈME RELANCE (J+7)
      const sixDaysBefore = new Date(now);
      sixDaysBefore.setDate(sixDaysBefore.getDate() - 6);

      const secondReminders = await this.prisma.invoice.findMany({
        where: {
          paymentStatus: 'PENDING',
          lastReminderAt: { lt: sixDaysBefore },
          reminderCount: 1
        },
        include: { reservation: { include: { user: true } } }
      });

      for (const invoice of secondReminders) {
        await this.prisma.invoice.update({
          where: { id: invoice.id },
          data: {
            reminderCount: 2,
            lastReminderAt: now
          }
        });

        await this.prisma.auditLog.create({
          data: {
            isSystem: true,
            action: 'USER_UPDATED' as any, // Dummy
            targetType: 'Invoice',
            targetId: invoice.id,
            details: 'Deuxième relance envoyée'
          }
        });
        await this.notifications.sendSecondPaymentReminder(invoice.reservation.user.email, invoice.reservation.user, invoice, invoice.reservation);
        processedCount++;
      }

      // BASCULEMENT EN IMPAYÉ + BLOCAGE
      const unpaidInvoices = await this.prisma.invoice.findMany({
        where: {
          paymentStatus: 'PENDING',
          reminderCount: { gte: settings.maxReminders },
          lastReminderAt: { lt: dayBefore }
        },
        include: { reservation: true }
      });

      for (const invoice of unpaidInvoices) {
        await this.prisma.invoice.update({
          where: { id: invoice.id },
          data: { paymentStatus: 'UNPAID' }
        });

        await this.prisma.user.update({
          where: { id: invoice.reservation.userId },
          data: {
            status: 'BLOCKED',
            blockedAt: now,
            blockReason: 'Factures impayées non régularisées après relances'
          }
        });

        await this.prisma.auditLog.create({
          data: {
            isSystem: true,
            action: 'USER_UPDATED' as any,
            targetType: 'User',
            targetId: invoice.reservation.userId,
            details: 'Compte bloqué pour impayés'
          }
        });
        processedCount++;
      }

      this.logger.log(`Job relances impayés : ${processedCount} actions réalisées`);
      this.updateStatus('unpaid-reminders', 'SUCCESS', processedCount);
    } catch (error: any) {
      this.logger.error('Erreur job relances', error.stack);
      this.updateStatus('unpaid-reminders', 'ERROR', 0, error.message);
    }
  }

  // JOB 3: Péremption des pénalités
  @Cron('0 5 1 * *', { name: 'penalty-expiry' })
  async expireOldPenalties() {
    this.logger.log('Lancement job: expireOldPenalties');
    try {
      const yearBefore = new Date();
      yearBefore.setFullYear(yearBefore.getFullYear() - 1);

      const users = await this.prisma.user.findMany({
        where: {
          pendingPenalty: true,
          penaltyCreatedAt: { lt: yearBefore }
        }
      });

      for (const user of users) {
        await this.prisma.user.update({
          where: { id: user.id },
          data: {
            pendingPenalty: false,
            penaltyCreatedAt: null
          }
        });
        this.logger.log(`Pénalité levée (péremption 12 mois) : ${user.id}`);
      }

      this.updateStatus('penalty-expiry', 'SUCCESS', users.length);
    } catch (error: any) {
      this.logger.error('Erreur péremption pénalités', error.stack);
      this.updateStatus('penalty-expiry', 'ERROR', 0, error.message);
    }
  }

  // JOB 4: Purge documents RGPD
  @Cron('0 3 * * *', { name: 'document-purge' })
  async purgeExpiredDocuments() {
    this.logger.log('Lancement job: purgeExpiredDocuments');
    try {
      const retentionDays = 90;
      const limitDate = new Date();
      limitDate.setDate(limitDate.getDate() - retentionDays);

      const invoices = await this.prisma.invoice.findMany({
        where: {
          OR: [
            { chequeDocumentUrl: { not: null } },
            { idDocumentUrl: { not: null } }
          ],
          AND: {
            OR: [
              { chequeValidatedAt: { lt: limitDate } },
              { chequeRejectedAt: { lt: limitDate } }
            ]
          }
        }
      });

      for (const inv of invoices) {
        // StorageService.delete(...)
        await this.prisma.invoice.update({
          where: { id: inv.id },
          data: {
            chequeDocumentUrl: null,
            idDocumentUrl: null
          }
        });

        await this.prisma.auditLog.create({
          data: {
            isSystem: true,
            action: 'RESERVATION_UPDATED' as any,
            targetType: 'Invoice',
            targetId: inv.id,
            details: 'Documents purgés'
          }
        });
      }

      this.updateStatus('document-purge', 'SUCCESS', invoices.length);
    } catch (error: any) {
      this.logger.error('Erreur purge documents', error.stack);
      this.updateStatus('document-purge', 'ERROR', 0, error.message);
    }
  }

  // JOB 5: Anonymisation comptes inactifs
  @Cron('0 2 * * 0', { name: 'inactive-anonymization' })
  async anonymizeInactiveAccounts() {
    this.logger.log('Lancement job: anonymizeInactiveAccounts');
    try {
      const years = 3;
      const limitDate = new Date();
      limitDate.setFullYear(limitDate.getFullYear() - years);

      const users = await this.prisma.user.findMany({
        where: {
          lastLoginAt: { lt: limitDate },
          isAnonymized: false,
          status: { not: 'BLOCKED' },
          reservations: {
            none: {
              status: { in: ['PENDING_APPROVAL', 'APPROVED', 'CONFIRMED'] }
            }
          }
        },
        take: 50
      });

      for (const user of users) {
        await this.prisma.user.update({
          where: { id: user.id },
          data: {
            firstName: 'Anonymisé',
            lastName: 'Anonymisé',
            email: `anonymized-${user.id}@sallesconnect.com`,
            phone: null,
            ifu: null,
            rccm: null,
            isAnonymized: true,
            anonymizedAt: new Date()
          }
        });

        await this.prisma.auditLog.create({
          data: {
            isSystem: true,
            action: 'USER_UPDATED' as any,
            targetType: 'User',
            targetId: user.id,
            details: 'Compte anonymisé pour inactivité'
          }
        });
      }

      this.updateStatus('inactive-anonymization', 'SUCCESS', users.length);
    } catch (error: any) {
      this.logger.error('Erreur anonymisation inactive', error.stack);
      this.updateStatus('inactive-anonymization', 'ERROR', 0, error.message);
    }
  }

  // JOB 6: Traitement demandes RGPD
  @Cron('0 4 * * *', { name: 'gdpr-processing' })
  async processGdprRequests() {
    this.logger.log('Lancement job: processGdprRequests');
    try {
      let processedCount = 0;

      // Exports
      const exports = await this.prisma.gdprRequest.findMany({
        where: { type: 'EXPORT', status: 'PENDING' }
      });

      for (const req of exports) {
        await this.prisma.gdprRequest.update({
          where: { id: req.id },
          data: { status: 'PROCESSING', processedAt: new Date() }
        });

        // Mock upload on S3 and url generation
        const exportFileUrl = `https://storage.example.com/mock-export/${req.id}.pdf`;

        await this.prisma.gdprRequest.update({
          where: { id: req.id },
          data: {
            status: 'COMPLETED',
            exportFileUrl,
            completedAt: new Date()
          }
        });
        processedCount++;
      }

      // Deletions
      const days = 30;
      const limit = new Date();
      limit.setDate(limit.getDate() - days);

      const deletions = await this.prisma.gdprRequest.findMany({
        where: {
          type: 'DELETE',
          status: 'PENDING',
          requestedAt: { lt: limit }
        },
        include: { user: true }
      });

      for (const req of deletions) {
        await this.prisma.user.update({
          where: { id: req.userId },
          data: {
            firstName: 'Anonymisé',
            lastName: 'Anonymisé',
            email: `deleted-${req.userId}@sallesconnect.com`,
            phone: null,
            ifu: null,
            rccm: null,
            isAnonymized: true,
            anonymizedAt: new Date()
          }
        });

        await this.prisma.gdprRequest.update({
          where: { id: req.id },
          data: { status: 'COMPLETED', completedAt: new Date() }
        });
        processedCount++;
      }

      this.updateStatus('gdpr-processing', 'SUCCESS', processedCount);
    } catch (error: any) {
      this.logger.error('Erreur traitement RGPD', error.stack);
      this.updateStatus('gdpr-processing', 'ERROR', 0, error.message);
    }
  }
}
