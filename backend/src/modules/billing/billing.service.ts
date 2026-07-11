import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { RejectChequeDto } from './dto/reject-cheque.dto';

@Injectable()
export class BillingService {
  private readonly logger = new Logger(BillingService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService
  ) {}

  async getMyInvoices(userId: string, filters: any) {
    const where: any = {
      reservation: { userId }
    };
    if (filters?.paymentStatus) {
      where.paymentStatus = filters.paymentStatus;
    }

    return this.prisma.invoice.findMany({
      where,
      include: {
        reservation: {
          select: { reference: true, startDate: true, endDate: true, room: { select: { name: true } } }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async getInvoiceById(invoiceId: string, userId: string) {
    const invoice = await this.prisma.invoice.findFirst({
      where: { id: invoiceId, reservation: { userId } },
      include: {
        reservation: {
          include: { room: true, user: true }
        }
      }
    });

    if (!invoice) throw new NotFoundException('Facture introuvable');
    return invoice;
  }

  async getInvoicePdfUrl(invoiceId: string, userId: string) {
    const invoice = await this.getInvoiceById(invoiceId, userId);
    
    // Mock PDF generation & signed URL
    const pdfUrl = \`https://storage.example.com/mock-pdf/\${invoice.invoiceNumber}.pdf?token=mocked-token\`;
    
    return { url: pdfUrl };
  }

  async uploadChequeDocuments(invoiceId: string, userId: string, chequeFile: any, idFile: any) {
    const invoice = await this.getInvoiceById(invoiceId, userId);

    if (invoice.paymentMethod !== 'CHEQUE') {
      throw new BadRequestException('Le mode de paiement n\'est pas un chèque.');
    }
    if (invoice.paymentStatus !== 'PENDING') {
      throw new BadRequestException('Le statut de la facture ne permet pas d\'uploader un chèque.');
    }

    // Mock upload security checks & actual upload to S3
    const chequeDocumentUrl = \`s3://mock-bucket/cheques/\${invoiceId}-\${Date.now()}.pdf\`;
    const idDocumentUrl = \`s3://mock-bucket/ids/\${invoiceId}-\${Date.now()}.pdf\`;

    const updated = await this.prisma.invoice.update({
      where: { id: invoiceId },
      data: {
        paymentStatus: 'VALIDATING',
        chequeDocumentUrl,
        idDocumentUrl
      }
    });

    await this.prisma.auditLog.create({
      data: {
        userId,
        action: 'PAYMENT_CHEQUE_UPLOADED',
        targetType: 'Invoice',
        targetId: invoiceId,
        details: 'Documents chèque uploadés'
      }
    });

    await this.notifications.notifyAdminNewCheque(invoice, invoice.reservation);

    return { status: 'VALIDATING', message: 'Documents reçus, en cours de validation' };
  }

  async getSignedDocumentUrl(invoiceId: string, adminId: string, docType: 'cheque' | 'id') {
    const invoice = await this.prisma.invoice.findUnique({ where: { id: invoiceId } });
    if (!invoice) throw new NotFoundException('Facture introuvable');

    const documentUrl = docType === 'cheque' ? invoice.chequeDocumentUrl : invoice.idDocumentUrl;
    if (!documentUrl) throw new NotFoundException('Document introuvable');

    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: 'DOCUMENT_ACCESS',
        targetType: 'Invoice',
        targetId: invoiceId,
        details: \`Accès document: \${docType}\`
      }
    });

    return {
      url: \`https://storage.example.com/mock-signed/\${docType}-\${invoiceId}?token=mock\`,
      expiresIn: 900
    };
  }

  async validateCheque(invoiceId: string, adminId: string) {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: { reservation: { include: { user: true } } }
    });

    if (!invoice) throw new NotFoundException('Facture introuvable');
    if (invoice.paymentStatus !== 'VALIDATING') {
      throw new BadRequestException('Le chèque n\'est pas en attente de validation.');
    }

    const updated = await this.prisma.invoice.update({
      where: { id: invoiceId },
      data: {
        paymentStatus: 'PAID',
        chequeValidatedAt: new Date(),
        chequeValidatedBy: adminId
      }
    });

    // Lever pénalité éventuelle si ce paiement la régularise (simplifié)
    await this.prisma.user.update({
      where: { id: invoice.reservation.userId },
      data: { pendingPenalty: false }
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: 'PAYMENT_CHEQUE_VALIDATED',
        targetType: 'Invoice',
        targetId: invoiceId,
      }
    });

    if ((invoice.reservation as any).user?.email) {
      await this.notifications.sendChequeValidatedEmail(
        (invoice.reservation as any).user.email,
        (invoice.reservation as any).user,
        updated,
        invoice.reservation
      );
    }

    // Mock scheduler for purge (in a real app we would use SchedulerRegistry)
    // this.schedulerRegistry.addTimeout(...)

    return updated;
  }

  async rejectCheque(invoiceId: string, adminId: string, reason: string) {
    const invoice = await this.prisma.invoice.findUnique({ where: { id: invoiceId } });
    
    if (!invoice) throw new NotFoundException('Facture introuvable');

    const updated = await this.prisma.invoice.update({
      where: { id: invoiceId },
      data: {
        paymentStatus: 'PENDING',
        chequeDocumentUrl: null,
        idDocumentUrl: null,
      }
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: 'PAYMENT_CHEQUE_REJECTED',
        targetType: 'Invoice',
        targetId: invoiceId,
        details: JSON.stringify({ reason })
      }
    });

    return updated;
  }

  async markAsPaid(invoiceId: string, adminId: string) {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: { reservation: true }
    });
    
    if (!invoice) throw new NotFoundException('Facture introuvable');

    const updated = await this.prisma.invoice.update({
      where: { id: invoiceId },
      data: {
        paymentStatus: 'PAID',
      }
    });

    await this.prisma.user.update({
      where: { id: invoice.reservation.userId },
      data: { pendingPenalty: false }
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: 'PAYMENT_MARKED_PAID',
        targetType: 'Invoice',
        targetId: invoiceId,
      }
    });

    return updated;
  }

  async purgeDocuments(invoiceId: string) {
    const invoice = await this.prisma.invoice.findUnique({ where: { id: invoiceId } });
    if (!invoice) return;

    await this.prisma.invoice.update({
      where: { id: invoiceId },
      data: {
        chequeDocumentUrl: null,
        idDocumentUrl: null
      }
    });

    await this.prisma.auditLog.create({
      data: {
        userId: 'SYSTEM',
        action: 'DOCUMENT_PURGED',
        targetType: 'Invoice',
        targetId: invoiceId,
      }
    });
  }

  async adminGetPendingPayments(filters: any) {
    return this.prisma.invoice.findMany({
      where: {
        paymentMethod: 'CHEQUE',
        paymentStatus: { in: ['VALIDATING', 'PENDING'] }
      },
      include: {
        reservation: { include: { user: { select: { firstName: true, lastName: true, email: true } } } }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async adminGetUnpaidInvoices() {
    return this.prisma.invoice.findMany({
      where: {
        paymentStatus: 'UNPAID'
      },
      include: {
        reservation: { include: { user: { select: { firstName: true, lastName: true, email: true } } } }
      },
      orderBy: { createdAt: 'desc' }
    });
  }
}
