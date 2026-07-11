import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);
  
  constructor(private config: ConfigService) {
    super({
      log: [
        { emit: 'event', level: 'query' },
        { emit: 'stdout', level: 'error' },
        { emit: 'stdout', level: 'warn' },
      ],
    });
  }
  
  async onModuleInit() {
    // Retry logic (3 tentatives avec backoff)
    let retries = 3;
    while (retries > 0) {
      try {
        await this.$connect();
        this.logger.log('✅ Base de données connectée');
        break;
      } catch (error) {
        retries--;
        if (retries === 0) throw error;
        this.logger.warn(`Connexion DB échouée, nouvelle tentative... (${retries} restantes)`);
        await new Promise(r => setTimeout(r, 2000));
      }
    }
  }
  
  async onModuleDestroy() {
    await this.$disconnect();
    this.logger.log('Base de données déconnectée');
  }
  
  // Helper : paginer les résultats
  async paginate<T>(
    model: any,
    args: any,
    page: number,
    limit: number
  ): Promise<{ data: T[]; total: number; page: number; totalPages: number }> {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      model.findMany({ ...args, skip, take: limit }),
      model.count({ where: args.where })
    ]);
    return {
      data,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    };
  }
  
  // Helper : vérifier chevauchement (avant insert pour message d'erreur clair)
  async checkReservationOverlap(
    roomId: string,
    startDate: Date,
    endDate: Date,
    excludeId?: string
  ): Promise<boolean> {
    const existing = await this.reservation.findFirst({
      where: {
        roomId,
        id: excludeId ? { not: excludeId } : undefined,
        status: { in: ['PENDING_APPROVAL', 'APPROVED', 'CONFIRMED'] },
        AND: [
          { startDate: { lt: endDate } },
          { endDate: { gt: startDate } }
        ]
      }
    });
    return !!existing;
  }
  
  // Helper : générer une référence unique
  async generateReservationReference(): Promise<string> {
    const year = new Date().getFullYear();
    const count = await this.reservation.count({
      where: { createdAt: { gte: new Date(`${year}-01-01`) } }
    });
    return `RES-${year}-${String(count + 1).padStart(5, '0')}`;
  }
  
  async generateInvoiceNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const count = await this.invoice.count({
      where: { emittedAt: { gte: new Date(`${year}-01-01`) } }
    });
    return `FAC-${year}-${String(count + 1).padStart(5, '0')}`;
  }
}
