import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { UpdateReservationRulesDto } from './dto/update-reservation-rules.dto';
import { UpdateBillingDto } from './dto/update-billing.dto';
import { UpdateRemindersDto } from './dto/update-reminders.dto';
import { UpdateGdprDto } from './dto/update-gdpr.dto';
import { UpdateNotificationsDto } from './dto/update-notifications.dto';

@Injectable()
export class SettingsService {
  private readonly logger = new Logger(SettingsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService
  ) {}

  async getSettings() {
    let settings = await this.prisma.systemSettings.findFirst();
    if (!settings) {
      settings = await this.prisma.systemSettings.create({
        data: {}
      });
    }
    return settings;
  }

  async updateReservationRules(dto: UpdateReservationRulesDto, adminId: string) {
    const settings = await this.getSettings();
    const updated = await this.prisma.systemSettings.update({
      where: { id: settings.id },
      data: {
        approvalDeadlineDays: dto.approvalDeadlineDays,
        freeCancellationHours: dto.freeCancellationHours,
        penaltyRate: dto.penaltyRate,
        penaltyExpiryMonths: dto.penaltyExpiryMonths
      }
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: 'SYSTEM_SETTINGS_UPDATED' as any,
        targetType: 'SystemSettings',
        targetId: settings.id,
        details: 'Mise à jour des règles de réservation'
      }
    });

    return updated;
  }

  async updateBilling(dto: UpdateBillingDto, adminId: string) {
    const settings = await this.getSettings();
    const updated = await this.prisma.systemSettings.update({
      where: { id: settings.id },
      data: {
        tvaRate: dto.tvaRate,
        chequeOrdre: dto.chequeOrdre,
        chequeBanque: dto.chequeBanque,
        chequeAddress: dto.chequeAddress
      }
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: 'SYSTEM_SETTINGS_UPDATED' as any,
        targetType: 'SystemSettings',
        targetId: settings.id,
        details: 'Mise à jour des paramètres de facturation'
      }
    });

    return updated;
  }

  async updateReminders(dto: UpdateRemindersDto, adminId: string) {
    const settings = await this.getSettings();
    const updated = await this.prisma.systemSettings.update({
      where: { id: settings.id },
      data: {
        firstReminderDays: dto.firstReminderDays,
        secondReminderDays: dto.secondReminderDays,
        maxReminders: dto.maxReminders
      }
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: 'SYSTEM_SETTINGS_UPDATED' as any,
        targetType: 'SystemSettings',
        targetId: settings.id,
        details: 'Mise à jour des paramètres de rappels'
      }
    });

    return updated;
  }

  async updateGdpr(dto: UpdateGdprDto, adminId: string) {
    const settings = await this.getSettings();
    const updated = await this.prisma.systemSettings.update({
      where: { id: settings.id },
      data: {
        documentRetentionDays: dto.documentRetentionDays,
        inactivityAnonymizeYears: dto.inactivityAnonymizeYears
      }
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: 'SYSTEM_SETTINGS_UPDATED' as any,
        targetType: 'SystemSettings',
        targetId: settings.id,
        details: 'Mise à jour des paramètres RGPD'
      }
    });

    return updated;
  }

  async updateNotifications(dto: UpdateNotificationsDto, adminId: string) {
    const settings = await this.getSettings();
    const updated = await this.prisma.systemSettings.update({
      where: { id: settings.id },
      data: {
        senderEmail: dto.senderEmail,
        senderName: dto.senderName,
        replyToEmail: dto.replyToEmail
      }
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: 'SYSTEM_SETTINGS_UPDATED' as any,
        targetType: 'SystemSettings',
        targetId: settings.id,
        details: 'Mise à jour des paramètres de notifications'
      }
    });

    return updated;
  }

  async publishNewGdprVersion(adminId: string, summary: string) {
    const settings = await this.getSettings();
    // Assuming version is an integer or can be parsed as float, but typical implementation uses string/decimal
    // In our Prisma schema, gdprConsentVersion is a String '1.0', we'll just increment it to '2.0' etc or parse
    let [major, minor] = (settings.gdprConsentVersion || '1.0').split('.').map(Number);
    if (isNaN(major)) major = 1;
    if (isNaN(minor)) minor = 0;
    
    // Increment version
    minor += 1;
    if (minor >= 10) {
      major += 1;
      minor = 0;
    }
    const newVersion = \`\${major}.\${minor}\`;

    const updated = await this.prisma.systemSettings.update({
      where: { id: settings.id },
      data: {
        gdprConsentVersion: newVersion
      }
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: 'SYSTEM_SETTINGS_UPDATED' as any,
        targetType: 'SystemSettings',
        targetId: settings.id,
        details: \`Nouvelle version de consentement RGPD publiée : \${newVersion}\`
      }
    });

    return updated;
  }

  async testEmailConfiguration(adminEmail: string) {
    try {
      await this.notificationsService.sendTestEmail(adminEmail);
      return { success: true, message: 'Email de test envoyé avec succès' };
    } catch (e) {
      this.logger.error('Failed to send test email', e);
      return { success: false, message: 'Échec de l\'envoi de l\'email de test' };
    }
  }
}
