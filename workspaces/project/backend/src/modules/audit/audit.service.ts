import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma, AuditAction } from '@prisma/client';
import { AuditFilterDto } from './dto/audit-filter.dto';

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);
  
  constructor(private prisma: PrismaService) {}
  
  async log(data: {
    userId?: string;
    userEmail?: string;
    userRole?: string;
    isSystem?: boolean;
    action: AuditAction;
    targetType: string;
    targetId?: string;
    details?: string;
    ipAddress?: string;
  }): Promise<void> {
    this.prisma.auditLog.create({
      data: {
        userId: data.userId || null,
        userEmail: data.userEmail || (data.isSystem ? 'SYSTEM' : null),
        userRole: data.userRole || (data.isSystem ? 'SYSTEM' : null),
        isSystem: data.isSystem || false,
        action: data.action,
        targetType: data.targetType,
        targetId: data.targetId || null,
        details: data.details || null,
        ipAddress: data.ipAddress || null
      }
    }).catch(err => {
      this.logger.error('Échec création AuditLog', err);
    });
  }
  
  async findAll(filters: AuditFilterDto, page: number, limit: number) {
    const where: Prisma.AuditLogWhereInput = {};
    
    if (filters.search) {
      where.OR = [
        { userEmail: { contains: filters.search, mode: 'insensitive' } },
        { details: { contains: filters.search, mode: 'insensitive' } },
        { targetId: { contains: filters.search } }
      ];
    }
    
    if (filters.action && filters.action !== 'all') {
      where.action = filters.action as AuditAction;
    }
    
    if (filters.from || filters.to) {
      where.createdAt = {
        ...(filters.from && { gte: new Date(filters.from) }),
        ...(filters.to && { lte: new Date(filters.to) })
      };
    }
    
    if (filters.isSystem !== undefined) {
      where.isSystem = filters.isSystem;
    }
    
    const [data, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          user: {
            select: { firstName: true, lastName: true }
          }
        }
      }),
      this.prisma.auditLog.count({ where })
    ]);
    
    return {
      data,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      limit
    };
  }
  
  async findById(id: string) {
    const log = await this.prisma.auditLog.findUnique({ where: { id } });
    if (!log) throw new NotFoundException('Log d\'audit introuvable');
    return log;
  }
  
  async exportCsv(filters: AuditFilterDto): Promise<Buffer> {
    const where: Prisma.AuditLogWhereInput = {};
    if (filters.search) {
      where.userEmail = { contains: filters.search, mode: 'insensitive' };
    }
    if (filters.action && filters.action !== 'all') {
      where.action = filters.action as AuditAction;
    }
    if (filters.from || filters.to) {
      where.createdAt = {
        ...(filters.from && { gte: new Date(filters.from) }),
        ...(filters.to && { lte: new Date(filters.to) })
      };
    }
    
    const logs = await this.prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 10000
    });
    
    const headers = [
      'Timestamp',
      'Utilisateur',
      'Email',
      'Rôle',
      'Action',
      'Cible (Type)',
      'Cible (ID)',
      'Adresse IP',
      'Système',
      'Détails'
    ].join(';');
    
    const rows = logs.map(log => [
      new Date(log.createdAt).toLocaleString('fr-FR'),
      log.userEmail || '',
      log.userEmail || '',
      log.userRole || '',
      log.action,
      log.targetType || '',
      log.targetId || '',
      log.ipAddress || '',
      log.isSystem ? 'Oui' : 'Non',
      `"${(log.details || '').replace(/"/g, '""')}"`
    ].join(';'));
    
    const csv = [headers, ...rows].join('\n');
    const bom = '\uFEFF';
    return Buffer.from(bom + csv, 'utf-8');
  }
  
  async getStats(from?: string, to?: string) {
    const dateFilter = (from || to) ? {
      createdAt: {
        ...(from && { gte: new Date(from) }),
        ...(to && { lte: new Date(to) })
      }
    } : {};
    
    const [
      totalEntries,
      systemEntries,
      documentAccesses,
      byAction
    ] = await Promise.all([
      this.prisma.auditLog.count({ where: dateFilter }),
      this.prisma.auditLog.count({
        where: { ...dateFilter, isSystem: true }
      }),
      this.prisma.auditLog.count({
        where: { ...dateFilter, action: AuditAction.DOCUMENT_ACCESS }
      }),
      this.prisma.auditLog.groupBy({
        by: ['action'],
        where: dateFilter,
        _count: { action: true },
        orderBy: { _count: { action: 'desc' } }
      })
    ]);
    
    return {
      totalEntries,
      systemEntries,
      humanEntries: totalEntries - systemEntries,
      documentAccesses,
      byAction: byAction.map(item => ({
        action: item.action,
        count: item._count.action
      }))
    };
  }
}
