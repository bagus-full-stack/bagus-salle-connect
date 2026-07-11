import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { CheckAvailabilityDto } from './dto/check-availability.dto';

@Injectable()
export class RoomsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(includeInactive = false) {
    return this.prisma.room.findMany({
      where: includeInactive ? undefined : { isActive: true },
      include: {
        images: true,
        equipment: {
          include: { equipment: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async findById(id: string) {
    const room = await this.prisma.room.findUnique({
      where: { id },
      include: {
        images: true,
        equipment: {
          include: { equipment: true }
        }
      }
    });

    if (!room) {
      throw new NotFoundException('Salle introuvable');
    }

    return room;
  }

  async checkAvailability(dto: CheckAvailabilityDto) {
    const { startDate, endDate, participantCount, category } = dto;
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start >= end) {
      throw new BadRequestException('La date de début doit être antérieure à la date de fin.');
    }

    const whereClause: any = { isActive: true };
    if (participantCount) {
      whereClause.capacity = { gte: participantCount };
    }
    if (category) {
      whereClause.category = category;
    }

    const rooms = await this.prisma.room.findMany({
      where: whereClause,
      include: {
        reservations: {
          where: {
            status: { in: ['PENDING_APPROVAL', 'APPROVED', 'CONFIRMED'] },
            AND: [
              { startDate: { lt: end } },
              { endDate: { gt: start } }
            ]
          }
        },
        manualBlocks: {
          where: {
            AND: [
              { startDate: { lt: end } },
              { endDate: { gt: start } }
            ]
          }
        }
      }
    });

    const durationMs = end.getTime() - start.getTime();
    const durationHours = durationMs / (1000 * 60 * 60);

    return rooms.map(room => {
      const isAvailable = room.reservations.length === 0 && room.manualBlocks.length === 0;
      
      let estimatedPrice = 0;
      if (durationHours <= 4) {
        estimatedPrice = room.halfDayPrice || (room.hourlyPrice * durationHours);
      } else if (durationHours <= 8) {
        estimatedPrice = room.fullDayPrice;
      } else {
        const days = Math.ceil(durationHours / 24);
        estimatedPrice = room.fullDayPrice * days;
      }

      return {
        roomId: room.id,
        roomName: room.name,
        isAvailable,
        estimatedPrice,
        capacitySufficient: participantCount ? room.capacity >= participantCount : true,
        suggestedSlots: isAvailable ? [] : []
      };
    });
  }

  async create(dto: CreateRoomDto, adminId: string) {
    const { equipmentIds, ...roomData } = dto;
    
    return this.prisma.room.create({
      data: {
        ...roomData,
        equipment: equipmentIds ? {
          create: equipmentIds.map(id => ({
            equipment: { connect: { id } }
          }))
        } : undefined
      }
    });
  }

  async update(id: string, dto: UpdateRoomDto, adminId: string) {
    const { equipmentIds, ...roomData } = dto;
    
    await this.findById(id);

    const updateData: any = { ...roomData };

    if (equipmentIds) {
      updateData.equipment = {
        deleteMany: {},
        create: equipmentIds.map(eqId => ({
          equipment: { connect: { id: eqId } }
        }))
      };
    }

    return this.prisma.room.update({
      where: { id },
      data: updateData
    });
  }

  async deactivate(id: string, adminId: string) {
    await this.findById(id);
    
    const futureReservations = await this.prisma.reservation.count({
      where: {
        roomId: id,
        startDate: { gt: new Date() },
        status: { in: ['PENDING_APPROVAL', 'APPROVED', 'CONFIRMED'] }
      }
    });

    if (futureReservations > 0) {
      throw new BadRequestException('Impossible de désactiver une salle avec des réservations futures actives.');
    }

    return this.prisma.room.update({
      where: { id },
      data: { isActive: false }
    });
  }

  async activate(id: string, adminId: string) {
    await this.findById(id);
    return this.prisma.room.update({
      where: { id },
      data: { isActive: true }
    });
  }

  async addImage(roomId: string, file: any) {
    const imagesCount = await this.prisma.roomImage.count({
      where: { roomId }
    });

    const isPrimary = imagesCount === 0;
    const url = `https://storage.example.com/mock/${file.originalname || 'image.jpg'}`;

    return this.prisma.roomImage.create({
      data: {
        roomId,
        url,
        isPrimary
      }
    });
  }

  async deleteImage(roomId: string, imageId: string) {
    const image = await this.prisma.roomImage.findFirst({
      where: { id: imageId, roomId }
    });

    if (!image) {
      throw new NotFoundException('Image introuvable');
    }

    await this.prisma.roomImage.delete({
      where: { id: imageId }
    });

    if (image.isPrimary) {
      const anotherImage = await this.prisma.roomImage.findFirst({
        where: { roomId }
      });

      if (anotherImage) {
        await this.prisma.roomImage.update({
          where: { id: anotherImage.id },
          data: { isPrimary: true }
        });
      }
    }

    return { message: 'Image supprimée avec succès' };
  }

  async setPrimaryImage(roomId: string, imageId: string) {
    const image = await this.prisma.roomImage.findFirst({
      where: { id: imageId, roomId }
    });

    if (!image) {
      throw new NotFoundException('Image introuvable');
    }

    await this.prisma.roomImage.updateMany({
      where: { roomId },
      data: { isPrimary: false }
    });

    return this.prisma.roomImage.update({
      where: { id: imageId },
      data: { isPrimary: true }
    });
  }

  async getRoomStats(roomId: string, from: Date, to: Date) {
    const reservations = await this.prisma.reservation.findMany({
      where: {
        roomId,
        startDate: { gte: from },
        endDate: { lte: to }
      },
      include: { invoice: true, user: { select: { firstName: true, lastName: true, email: true } } }
    });

    const durationMs = to.getTime() - from.getTime();
    const periodDays = Math.ceil(durationMs / (1000 * 60 * 60 * 24)) || 1;
    
    const reservedDays = reservations
      .filter(r => ['CONFIRMED', 'APPROVED'].includes(r.status))
      .reduce((acc, r) => acc + Math.ceil(r.duration / 24), 0);

    const occupation = Math.min((reservedDays / periodDays) * 100, 100);

    const revenue = reservations
      .filter(r => r.status === 'CONFIRMED')
      .reduce((acc, r) => acc + (r.totalAmount || 0), 0);

    const reservationsByStatus = reservations.reduce((acc, r) => {
      acc[r.status] = (acc[r.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const byPaymentMethod = reservations
      .filter(r => r.invoice)
      .reduce((acc, r) => {
        const method = r.invoice?.paymentMethod;
        if (method) {
          acc[method] = (acc[method] || 0) + 1;
        }
        return acc;
      }, {} as Record<string, number>);

    return {
      occupation,
      revenue,
      reservationsByStatus,
      byPaymentMethod,
      recentReservations: reservations.slice(0, 10)
    };
  }
}
