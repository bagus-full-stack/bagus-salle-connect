import { Injectable, NotFoundException, BadRequestException, ConflictException, ForbiddenException, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { CancelReservationDto } from './dto/cancel-reservation.dto';
import { RejectReservationDto } from './dto/reject-reservation.dto';
import { FilterDto } from './dto/filter.dto';
import { AdminFilterDto } from './dto/admin-filter.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class ReservationsService {
  private readonly logger = new Logger(ReservationsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService
  ) {}

  async create(userId: string, dto: CreateReservationDto) {
    const room = await this.prisma.room.findUnique({ where: { id: dto.roomId } });
    if (!room || !room.isActive) {
      throw new NotFoundException('Salle introuvable ou inactive');
    }

    const start = new Date(dto.startDate);
    const end = new Date(dto.endDate);
    
    if (start >= end) {
      throw new BadRequestException('La date de début doit être avant la date de fin.');
    }
    if (start < new Date()) {
      throw new BadRequestException('La réservation doit être dans le futur.');
    }

    const durationMs = end.getTime() - start.getTime();
    const duration = durationMs / (1000 * 60 * 60);
    
    if (duration < 1) {
      throw new BadRequestException('La durée minimale est de 1 heure.');
    }

    let baseAmount = 0;
    if (duration <= 4) {
      baseAmount = room.halfDayPrice || (room.hourlyPrice * duration);
    } else if (duration <= 8) {
      baseAmount = room.fullDayPrice;
    } else {
      const days = Math.ceil(duration / 24);
      baseAmount = room.fullDayPrice * days;
    }
    baseAmount = Math.round(baseAmount);

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Utilisateur introuvable');

    const settings = await this.prisma.systemSettings.findUnique({ where: { id: 'default' } }) || {
      penaltyRate: 0.10,
      tvaRate: 0.18,
      approvalDeadlineDays: 7,
      id: 'default',
      freeCancellationHours: 24,
      updatedAt: new Date(),
    };

    let penaltyAmount = 0;
    if (user.pendingPenalty) {
      penaltyAmount = Math.round(baseAmount * settings.penaltyRate);
    }

    const totalAmount = baseAmount + penaltyAmount;

    const reservation = await this.prisma.$transaction(async (tx) => {
      const overlap = await tx.reservation.findFirst({
        where: {
          roomId: dto.roomId,
          status: { in: ['PENDING_APPROVAL', 'APPROVED', 'CONFIRMED'] },
          AND: [
            { startDate: { lt: end } },
            { endDate: { gt: start } }
          ]
        }
      });
      
      if (overlap) {
        throw new ConflictException('23P01');
      }

      const currentYear = new Date().getFullYear();
      const countRes = await tx.reservation.count({
        where: { createdAt: { gte: new Date(`${currentYear}-01-01`) } }
      });
      const reference = `RES-${currentYear}-${String(countRes + 1).padStart(5, '0')}`;

      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + settings.approvalDeadlineDays);

      const createdRes = await tx.reservation.create({
        data: {
          reference,
          userId,
          roomId: dto.roomId,
          startDate: start,
          endDate: end,
          duration,
          baseAmount,
          penaltyAmount,
          totalAmount,
          status: 'PENDING_APPROVAL',
          expiresAt,
          paymentMethod: dto.paymentMethod,
        }
      });

      const countInv = await tx.invoice.count({
        where: { emittedAt: { gte: new Date(`${currentYear}-01-01`) } }
      });
      const invoiceNumber = `FAC-${currentYear}-${String(countInv + 1).padStart(5, '0')}`;
      
      const tvaAmount = Math.round(totalAmount * settings.tvaRate);
      const totalTtc = totalAmount + tvaAmount;

      await tx.invoice.create({
        data: {
          invoiceNumber,
          reservationId: createdRes.id,
          amount: totalAmount,
          tvaRate: settings.tvaRate,
          tvaAmount,
          totalTtc,
          paymentMethod: dto.paymentMethod,
          paymentStatus: 'PENDING'
        }
      });

      return createdRes;
    });

    await this.prisma.auditLog.create({
      data: {
        userId,
        userRole: user.role,
        action: 'RESERVATION_CREATED',
        targetType: 'Reservation',
        targetId: reservation.id,
        details: 'Nouvelle réservation créée'
      }
    });

    return reservation;
  }

  async getCancellationInfo(reservationId: string, userId: string) {
    const reservation = await this.prisma.reservation.findFirst({
      where: { id: reservationId, userId },
      include: { room: true }
    });

    if (!reservation) throw new NotFoundException('Réservation introuvable');

    if (!['PENDING_APPROVAL', 'APPROVED', 'CONFIRMED'].includes(reservation.status)) {
      throw new BadRequestException('Cette réservation ne peut plus être annulée.');
    }

    const settings = await this.prisma.systemSettings.findUnique({ where: { id: 'default' } });
    const freeCancellationHours = settings?.freeCancellationHours || 24;
    const penaltyRate = settings?.penaltyRate || 0.10;
    
    const deadline = new Date(reservation.startDate);
    deadline.setHours(deadline.getHours() - freeCancellationHours);
    
    const isLateCancellation = new Date() > deadline;
    const penaltyAmount = isLateCancellation ? Math.round(reservation.baseAmount * penaltyRate) : 0;

    return {
      isLateCancellation,
      penaltyAmount,
      cancellationDeadline: deadline,
      freeCancellationHours
    };
  }

  async cancel(reservationId: string, userId: string, dto: CancelReservationDto) {
    const reservation = await this.prisma.reservation.findFirst({
      where: { id: reservationId, userId }
    });

    if (!reservation) throw new NotFoundException('Réservation introuvable');

    if (!['PENDING_APPROVAL', 'APPROVED', 'CONFIRMED'].includes(reservation.status)) {
      throw new BadRequestException('Cette réservation ne peut plus être annulée.');
    }

    const settings = await this.prisma.systemSettings.findUnique({ where: { id: 'default' } });
    const freeCancellationHours = settings?.freeCancellationHours || 24;
    
    const deadline = new Date(reservation.startDate);
    deadline.setHours(deadline.getHours() - freeCancellationHours);
    const isLateCancellation = new Date() > deadline;

    await this.prisma.$transaction(async (tx) => {
      await tx.reservation.update({
        where: { id: reservationId },
        data: {
          status: 'CANCELLED',
          cancelledAt: new Date(),
          cancelledBy: userId
        }
      });

      const invoice = await tx.invoice.findUnique({ where: { reservationId } });
      if (invoice) {
        // Optionnel, on peut modifier le statut de la facture ici
        // Mais nous ne modifierons pas pour éviter des soucis de validation Enum si CANCELLED n'existe pas.
      }

      if (isLateCancellation) {
        await tx.user.update({
          where: { id: userId },
          data: {
            pendingPenalty: true,
            penaltyCreatedAt: new Date()
          }
        });
      }
    });

    await this.prisma.auditLog.create({
      data: {
        userId,
        action: 'RESERVATION_CANCELLED',
        targetType: 'Reservation',
        targetId: reservationId,
        details: JSON.stringify({ reason: dto.reason, isLateCancellation })
      }
    });

    return { wasLateCancellation: isLateCancellation };
  }

  async confirm(reservationId: string, userId: string) {
    const reservation = await this.prisma.reservation.findFirst({
      where: { id: reservationId, userId }
    });

    if (!reservation) throw new NotFoundException('Réservation introuvable');
    if (reservation.status !== 'APPROVED') {
      throw new BadRequestException('La réservation doit être approuvée pour être confirmée.');
    }

    const updated = await this.prisma.reservation.update({
      where: { id: reservationId },
      data: {
        status: 'CONFIRMED',
        confirmedAt: new Date()
      }
    });

    await this.prisma.auditLog.create({
      data: {
        userId,
        action: 'RESERVATION_CONFIRMED',
        targetType: 'Reservation',
        targetId: reservationId,
      }
    });

    return updated;
  }

  async getMyReservations(userId: string, filters: FilterDto) {
    const where: Prisma.ReservationWhereInput = { userId };
    
    if (filters.status) {
      where.status = filters.status as any;
    }
    if (filters.search) {
      where.reference = { contains: filters.search, mode: 'insensitive' };
    }

    const page = filters.page || 1;
    const limit = filters.limit || 10;

    return this.prisma.paginate(this.prisma.reservation, {
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        room: { select: { name: true, contactPhone: true } },
        invoice: { select: { paymentStatus: true } }
      }
    }, page, limit);
  }

  async getById(reservationId: string, userId: string) {
    const reservation = await this.prisma.reservation.findFirst({
      where: { id: reservationId, userId },
      include: { room: true, invoice: true }
    });

    if (!reservation) throw new NotFoundException('Réservation introuvable');

    const settings = await this.prisma.systemSettings.findUnique({ where: { id: 'default' } });
    const freeCancellationHours = settings?.freeCancellationHours || 24;
    const deadline = new Date(reservation.startDate);
    deadline.setHours(deadline.getHours() - freeCancellationHours);

    const timeline = [
      { status: 'Créée', date: reservation.createdAt },
      ...(reservation.approvedAt ? [{ status: 'Approuvée', date: reservation.approvedAt }] : []),
      ...(reservation.confirmedAt ? [{ status: 'Confirmée', date: reservation.confirmedAt }] : []),
      ...(reservation.cancelledAt ? [{ status: 'Annulée', date: reservation.cancelledAt }] : [])
    ];

    return { ...reservation, cancellationDeadline: deadline, timeline };
  }

  // --- ADMIN ---

  async adminFindAll(filters: AdminFilterDto) {
    const where: Prisma.ReservationWhereInput = {};
    
    if (filters.status) where.status = filters.status as any;
    if (filters.roomId) where.roomId = filters.roomId;
    if (filters.search) {
      where.OR = [
        { reference: { contains: filters.search, mode: 'insensitive' } },
        { user: { email: { contains: filters.search, mode: 'insensitive' } } },
        { user: { lastName: { contains: filters.search, mode: 'insensitive' } } }
      ];
    }
    if (filters.startDate && filters.endDate) {
      where.startDate = { gte: new Date(filters.startDate) };
      where.endDate = { lte: new Date(filters.endDate) };
    }

    const page = filters.page || 1;
    const limit = filters.limit || 10;

    const result = await this.prisma.paginate(this.prisma.reservation, {
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { firstName: true, lastName: true, email: true } },
        room: { select: { name: true } },
      }
    }, page, limit);

    const now = new Date();
    const enrichedData = result.data.map((r: any) => {
      if (r.status === 'PENDING_APPROVAL' && r.expiresAt) {
        const diff = new Date(r.expiresAt).getTime() - now.getTime();
        const daysUntilExpiry = Math.ceil(diff / (1000 * 3600 * 24));
        return {
          ...r,
          daysUntilExpiry,
          isExpiringSoon: daysUntilExpiry <= 2
        };
      }
      return r;
    });

    return { ...result, data: enrichedData };
  }

  async adminFindById(id: string) {
    const reservation = await this.prisma.reservation.findUnique({
      where: { id },
      include: {
        user: true,
        room: true,
        invoice: true
      }
    });

    if (!reservation) throw new NotFoundException('Réservation introuvable');

    const overlap = await this.prisma.reservation.findFirst({
      where: {
        id: { not: id },
        roomId: reservation.roomId,
        status: { in: ['PENDING_APPROVAL', 'APPROVED', 'CONFIRMED'] },
        AND: [
          { startDate: { lt: reservation.endDate } },
          { endDate: { gt: reservation.startDate } }
        ]
      }
    });

    return { ...reservation, hasPotentialConflict: !!overlap };
  }

  async approve(reservationId: string, adminId: string) {
    const reservation = await this.prisma.reservation.findUnique({ 
      where: { id: reservationId },
      include: { user: true }
    });
    if (!reservation) throw new NotFoundException('Réservation introuvable');

    if (reservation.status !== 'PENDING_APPROVAL') {
      throw new BadRequestException('Seule une réservation en attente peut être approuvée.');
    }

    const overlap = await this.prisma.reservation.findFirst({
      where: {
        id: { not: reservationId },
        roomId: reservation.roomId,
        status: { in: ['PENDING_APPROVAL', 'APPROVED', 'CONFIRMED'] },
        AND: [
          { startDate: { lt: reservation.endDate } },
          { endDate: { gt: reservation.startDate } }
        ]
      }
    });

    if (overlap) {
      throw new ConflictException('Chevauchement de dates détecté avec une réservation existante.');
    }

    const updated = await this.prisma.reservation.update({
      where: { id: reservationId },
      data: {
        status: 'APPROVED',
        approvedAt: new Date(),
        approvedBy: adminId
      }
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: 'RESERVATION_APPROVED',
        targetType: 'Reservation',
        targetId: reservationId,
      }
    });

    if (reservation.user?.email) {
      await this.notifications.sendApprovalEmail(reservation.user.email, reservation.user, updated);
    }

    return updated;
  }

  async reject(reservationId: string, adminId: string, dto: RejectReservationDto) {
    const reservation = await this.prisma.reservation.findUnique({ 
      where: { id: reservationId },
      include: { user: true }
    });
    if (!reservation) throw new NotFoundException('Réservation introuvable');

    if (!['PENDING_APPROVAL', 'APPROVED'].includes(reservation.status)) {
      throw new BadRequestException('Statut invalide pour un rejet.');
    }

    const updated = await this.prisma.reservation.update({
      where: { id: reservationId },
      data: {
        status: 'REJECTED',
        rejectionReason: dto.reason
      }
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: 'RESERVATION_REJECTED',
        targetType: 'Reservation',
        targetId: reservationId,
        details: JSON.stringify({ reason: dto.reason })
      }
    });

    if (reservation.user?.email) {
      await this.notifications.sendRejectionEmail(reservation.user.email, reservation.user, updated, dto.reason);
    }

    return updated;
  }
}
