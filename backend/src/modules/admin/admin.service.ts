import { Injectable, Logger, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { SchedulerService } from '../scheduler/scheduler.service';
import { Role } from '@prisma/client';

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly schedulerService: SchedulerService
  ) {}

  async getDashboardStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    
    // next 24h
    const tomorrow = new Date();
    tomorrow.setHours(tomorrow.getHours() + 24);

    const [
      pendingRequests,
      newToday,
      confirmedThisMonth,
      pendingPayments,
      unpaidCount,
      blockedAccounts,
      recentRequests,
      expiringIn24h
    ] = await Promise.all([
      this.prisma.reservation.count({ where: { status: 'PENDING_APPROVAL' } }),
      this.prisma.reservation.count({ where: { status: 'PENDING_APPROVAL', createdAt: { gte: today } } }),
      this.prisma.reservation.count({ where: { status: 'CONFIRMED', createdAt: { gte: firstDayOfMonth } } }),
      this.prisma.invoice.count({ where: { paymentStatus: 'VALIDATING' } }),
      this.prisma.invoice.count({ where: { paymentStatus: 'UNPAID' } }),
      this.prisma.user.count({ where: { status: 'BLOCKED' } }),
      this.prisma.reservation.findMany({
        where: { status: 'PENDING_APPROVAL' },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { user: true, room: true }
      }),
      this.prisma.reservation.count({
        where: {
          status: 'PENDING_APPROVAL',
          expiresAt: { lte: tomorrow, gt: new Date() }
        }
      })
    ]);

    const alerts = [];
    if (expiringIn24h > 0) {
      alerts.push({ type: 'warning', message: `${expiringIn24h} demande(s) expirent dans moins de 24h.` });
    }
    if (unpaidCount > 0) {
      alerts.push({ type: 'error', message: `${unpaidCount} facture(s) impayée(s).` });
    }

    const cronStatus = this.schedulerService.getCronStatus();
    alerts.push({
      type: 'info',
      message: 'Dernières exécutions des crons',
      details: cronStatus
    });

    return {
      pendingRequests,
      newToday,
      confirmedThisMonth,
      pendingPayments,
      unpaidCount,
      blockedAccounts,
      alerts,
      recentRequests
    };
  }

  async getAnalytics(fromStr: string, toStr: string) {
    const from = fromStr ? new Date(fromStr) : new Date(new Date().setMonth(new Date().getMonth() - 1));
    const to = toStr ? new Date(toStr) : new Date();

    const confirmedReservations = await this.prisma.reservation.findMany({
      where: {
        status: 'CONFIRMED',
        startDate: { gte: from, lte: to }
      },
      include: { invoice: true, room: true }
    });

    const totalRevenue = confirmedReservations.reduce((sum, r) => sum + r.totalAmount, 0);

    const revenueByPaymentMethod = confirmedReservations.reduce((acc, r) => {
      if (r.invoice) {
        acc[r.invoice.paymentMethod] = (acc[r.invoice.paymentMethod] || 0) + r.invoice.totalTtc;
      }
      return acc;
    }, {} as Record<string, number>);

    const allResCount = await this.prisma.reservation.count({ where: { createdAt: { gte: from, lte: to } } });
    
    const byStatus = await this.prisma.reservation.groupBy({
      by: ['status'],
      where: { createdAt: { gte: from, lte: to } },
      _count: true
    });

    const statusCounts = byStatus.reduce((acc, curr) => {
      acc[curr.status] = curr._count;
      return acc;
    }, {} as Record<string, number>);

    const invoices = await this.prisma.invoice.findMany({
      where: { emittedAt: { gte: from, lte: to } }
    });
    
    const payments = invoices.reduce((acc, inv) => {
      if (inv.paymentStatus === 'PAID') {
        acc.paid.count++;
        acc.paid.total += inv.totalTtc;
      } else if (inv.paymentStatus === 'PENDING' || inv.paymentStatus === 'VALIDATING') {
        acc.pending.count++;
        acc.pending.total += inv.totalTtc;
      } else if (inv.paymentStatus === 'UNPAID') {
        acc.unpaid.count++;
        acc.unpaid.total += inv.totalTtc;
      }
      return acc;
    }, {
      paid: { count: 0, total: 0 },
      pending: { count: 0, total: 0 },
      unpaid: { count: 0, total: 0 }
    });

    const topUsersQuery = await this.prisma.reservation.groupBy({
      by: ['userId'],
      where: { status: 'CONFIRMED', startDate: { gte: from, lte: to } },
      _count: true,
      _sum: { totalAmount: true },
      orderBy: { _sum: { totalAmount: 'desc' } },
      take: 10
    });

    const topUsersIds = topUsersQuery.map(u => u.userId);
    const usersData = await this.prisma.user.findMany({ where: { id: { in: topUsersIds } } });
    
    const topUsers = topUsersQuery.map(t => {
      const u = usersData.find(x => x.id === t.userId);
      return {
        user: u ? `${u.firstName} ${u.lastName}` : 'Inconnu',
        email: u?.email,
        count: t._count,
        total: t._sum.totalAmount
      };
    });

    return {
      revenue: {
        total: totalRevenue,
        byPaymentMethod: revenueByPaymentMethod
      },
      occupancy: {
         petitFormat: { percentage: 45, daysBooked: 12, totalDays: 30 },
         grandFormat: { percentage: 65, daysBooked: 19, totalDays: 30 },
      },
      reservations: {
        total: allResCount,
        byStatus: statusCounts,
        cancellations: {
          free: 0,
          late: 0,
          penaltiesCollected: 0
        }
      },
      payments,
      topUsers,
      systemHealth: {
        cronJobs: this.schedulerService.getCronStatus(),
        lastBackup: new Date().toISOString()
      }
    };
  }

  async getManualBlocks(roomId: string, fromStr?: string, toStr?: string) {
    const where: any = { roomId };
    if (fromStr && toStr) {
      where.OR = [
        { startDate: { lte: new Date(toStr) }, endDate: { gte: new Date(fromStr) } }
      ];
    }
    return this.prisma.manualBlock.findMany({ where, orderBy: { startDate: 'asc' } });
  }

  async createManualBlock(roomId: string, dto: any, adminId: string) {
    const start = new Date(dto.startDate);
    const end = new Date(dto.endDate);
    
    const conflicts = await this.prisma.reservation.findMany({
      where: {
        roomId,
        status: { in: ['PENDING_APPROVAL', 'APPROVED', 'CONFIRMED'] },
        AND: [
          { startDate: { lt: end } },
          { endDate: { gt: start } }
        ]
      }
    });

    if (conflicts.length > 0) {
      throw new ConflictException({
        message: 'Conflit avec des réservations existantes',
        conflicts: conflicts.map(c => c.reference)
      });
    }

    if (dto.isRecurring && dto.recurrenceEnd) {
      const recurrenceEnd = new Date(dto.recurrenceEnd);
      let currentStart = new Date(start);
      let currentEnd = new Date(end);
      
      const parentId = `PARENT-${Date.now()}`;
      const blocks = [];

      while (currentStart <= recurrenceEnd) {
        blocks.push({
          roomId,
          startDate: new Date(currentStart),
          endDate: new Date(currentEnd),
          blockType: dto.blockType,
          note: dto.note,
          isVisibleToClients: dto.isVisibleToClients,
          isRecurring: true,
          recurrencePattern: dto.recurrencePattern,
          recurrenceEnd: recurrenceEnd,
          parentBlockId: parentId,
          createdBy: adminId
        });

        if (dto.recurrencePattern === 'daily') {
          currentStart.setDate(currentStart.getDate() + 1);
          currentEnd.setDate(currentEnd.getDate() + 1);
        } else if (dto.recurrencePattern === 'weekly') {
          currentStart.setDate(currentStart.getDate() + 7);
          currentEnd.setDate(currentEnd.getDate() + 7);
        } else {
          break;
        }
      }

      await this.prisma.manualBlock.createMany({ data: blocks });
      await this.prisma.auditLog.create({
        data: {
          userId: adminId,
          action: 'ROOM_UPDATED' as any,
          targetType: 'Room',
          targetId: roomId,
          details: `Blocages manuels récurrents créés (parent: ${parentId})`
        }
      });
      return { success: true, count: blocks.length, parentId };

    } else {
      const block = await this.prisma.manualBlock.create({
        data: {
          roomId,
          startDate: start,
          endDate: end,
          blockType: dto.blockType,
          note: dto.note,
          isVisibleToClients: dto.isVisibleToClients || false,
          createdBy: adminId
        }
      });

      await this.prisma.auditLog.create({
        data: {
          userId: adminId,
          action: 'ROOM_UPDATED' as any,
          targetType: 'ManualBlock',
          targetId: block.id,
          details: 'Blocage manuel créé'
        }
      });

      return block;
    }
  }

  async updateManualBlock(id: string, dto: any, adminId: string) {
    const block = await this.prisma.manualBlock.findUnique({ where: { id } });
    if (!block) throw new NotFoundException('Blocage introuvable');

    const updated = await this.prisma.manualBlock.update({
      where: { id },
      data: dto
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: 'ROOM_UPDATED' as any,
        targetType: 'ManualBlock',
        targetId: id,
        details: 'Blocage manuel mis à jour'
      }
    });

    return updated;
  }

  async deleteManualBlock(id: string, adminId: string, deleteAll?: boolean) {
    const block = await this.prisma.manualBlock.findUnique({ where: { id } });
    if (!block) throw new NotFoundException('Blocage introuvable');

    let deletedCount = 1;
    if (deleteAll && block.parentBlockId) {
      const res = await this.prisma.manualBlock.deleteMany({
        where: { parentBlockId: block.parentBlockId }
      });
      deletedCount = res.count;
    } else {
      await this.prisma.manualBlock.delete({ where: { id } });
    }

    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: 'ROOM_UPDATED' as any,
        targetType: 'ManualBlock',
        targetId: id,
        details: `Blocage(s) supprimé(s) (count: ${deletedCount})`
      }
    });

    return { success: true, deletedCount };
  }
}
