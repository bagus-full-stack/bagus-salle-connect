import { Injectable, NotFoundException, BadRequestException, ConflictException, ForbiddenException, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { GdprRequestDto } from './dto/gdpr-request.dto';
import { BlockUserDto } from './dto/block-user.dto';
import { GrantRoleDto } from './dto/grant-role.dto';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async getMyProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        _count: {
          select: { reservations: true }
        },
        gdprRequests: {
          orderBy: { requestedAt: 'desc' },
          take: 5
        }
      }
    });

    if (!user) throw new NotFoundException('Utilisateur introuvable');
    
    const { passwordHash, ...result } = user;
    return result;
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: dto
    });
    
    const { passwordHash, ...result } = user;
    return result;
  }

  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Utilisateur introuvable');

    const isValid = await bcrypt.compare(dto.currentPassword, user.passwordHash);
    if (!isValid) throw new BadRequestException('Mot de passe actuel incorrect');

    const rounds = this.configService.get<number>('bcrypt.rounds') || 12;
    const passwordHash = await bcrypt.hash(dto.newPassword, rounds);

    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash }
    });

    return { message: 'Mot de passe modifié avec succès' };
  }

  async submitGdprRequest(userId: string, dto: GdprRequestDto) {
    const existingPending = await this.prisma.gdprRequest.findFirst({
      where: {
        userId,
        type: dto.type,
        status: 'PENDING'
      }
    });

    if (existingPending) {
      throw new ConflictException('Vous avez déjà une demande en attente pour ce type.');
    }

    const request = await this.prisma.gdprRequest.create({
      data: {
        userId,
        type: dto.type,
        status: 'PENDING'
      }
    });

    // TODO: Envoyer email de confirmation
    this.logger.log(`GDPR Request created: ${request.id} for user ${userId}`);

    return {
      reference: request.id,
      type: request.type,
      requestedAt: request.requestedAt
    };
  }

  async cancelGdprRequest(userId: string, requestId: string) {
    const request = await this.prisma.gdprRequest.findFirst({
      where: { id: requestId, userId }
    });

    if (!request) {
      throw new NotFoundException('Demande introuvable');
    }

    if (request.status !== 'PENDING') {
      throw new BadRequestException('Seules les demandes en attente peuvent être annulées.');
    }

    await this.prisma.gdprRequest.update({
      where: { id: requestId },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date()
      }
    });

    return { message: 'Demande annulée avec succès' };
  }

  async getMyGdprRequests(userId: string) {
    return this.prisma.gdprRequest.findMany({
      where: { userId },
      orderBy: { requestedAt: 'desc' }
    });
  }

  // --- ADMIN ---

  async findAll(status?: string, accountType?: string, search?: string, page = 1, limit = 10) {
    const where: any = {};
    if (status) where.status = status;
    if (accountType) where.accountType = accountType;
    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } }
      ];
    }

    return this.prisma.paginate(this.prisma.user, {
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { reservations: true }
        }
      }
    }, page, limit);
  }

  async findOneById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        reservations: {
          orderBy: { createdAt: 'desc' },
          take: 5
        },
        auditLogs: {
          orderBy: { createdAt: 'desc' },
          take: 10
        }
      }
    });

    if (!user) throw new NotFoundException('Utilisateur introuvable');

    const { passwordHash, ...result } = user;
    return result;
  }

  async blockUser(adminId: string, userId: string, dto: BlockUserDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Utilisateur introuvable');
    
    if (user.status === 'BLOCKED') {
      throw new ConflictException('L\\'utilisateur est déjà bloqué');
    }

    if (user.role === 'SUPER_ADMIN') {
      throw new ForbiddenException('Impossible de bloquer un super-administrateur');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        status: 'BLOCKED',
        blockedAt: new Date(),
        blockReason: dto.reason
      }
    });

    const { passwordHash, ...result } = updatedUser;
    return result;
  }

  async unblockUser(adminId: string, userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Utilisateur introuvable');

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        status: 'ACTIVE',
        blockedAt: null,
        blockReason: null
      }
    });

    const { passwordHash, ...result } = updatedUser;
    return result;
  }

  async liftPenalty(adminId: string, userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Utilisateur introuvable');

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        pendingPenalty: false,
        penaltyCreatedAt: null
      }
    });

    const { passwordHash, ...result } = updatedUser;
    return result;
  }

  async anonymizeUser(adminId: string, userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Utilisateur introuvable');

    const activeReservations = await this.prisma.reservation.count({
      where: {
        userId,
        status: { in: ['PENDING_APPROVAL', 'APPROVED', 'CONFIRMED'] }
      }
    });

    if (activeReservations > 0) {
      throw new BadRequestException('Impossible d\\'anonymiser : l\\'utilisateur a des réservations actives.');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        email: `anonymized_${userId}@deleted.local`,
        firstName: 'Utilisateur',
        lastName: 'Supprimé',
        phone: null,
        ifu: null,
        rccm: null,
        passwordHash: '[SUPPRIMÉ]',
        isAnonymized: true,
        anonymizedAt: new Date(),
        status: 'INACTIVE',
        role: 'USER',
      }
    });

    const { passwordHash, ...result } = updatedUser;
    return result;
  }

  async grantRole(superAdminId: string, dto: GrantRoleDto) {
    const targetUser = await this.prisma.user.findUnique({ where: { email: dto.targetEmail } });
    if (!targetUser) throw new NotFoundException('Utilisateur cible introuvable');

    const updatedUser = await this.prisma.user.update({
      where: { id: targetUser.id },
      data: { role: dto.role }
    });

    const { passwordHash, ...result } = updatedUser;
    return result;
  }

  async revokeRole(superAdminId: string, targetUserId: string) {
    const targetUser = await this.prisma.user.findUnique({ where: { id: targetUserId } });
    if (!targetUser) throw new NotFoundException('Utilisateur cible introuvable');

    if (targetUserId === superAdminId) {
      throw new ForbiddenException('Impossible de révoquer ses propres droits.');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: targetUserId },
      data: { role: 'USER' }
    });

    const { passwordHash, ...result } = updatedUser;
    return result;
  }
}
