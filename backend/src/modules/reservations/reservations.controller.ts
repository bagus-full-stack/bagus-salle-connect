import { Controller, Get, Post, Patch, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ReservationsService } from './reservations.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { CancelReservationDto } from './dto/cancel-reservation.dto';
import { RejectReservationDto } from './dto/reject-reservation.dto';
import { FilterDto } from './dto/filter.dto';
import { AdminFilterDto } from './dto/admin-filter.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AccountNotBlockedGuard } from '../../common/guards/account-not-blocked.guard';
import { Role } from '@prisma/client';

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReservationsController {
  constructor(private readonly reservationsService: ReservationsService) {}

  @Get('reservations/my')
  getMyReservations(@CurrentUser('id') userId: string, @Query() filters: FilterDto) {
    return this.reservationsService.getMyReservations(userId, filters);
  }

  @Get('reservations/:id')
  getById(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.reservationsService.getById(id, userId);
  }

  @Get('reservations/cancellation-info/:id')
  getCancellationInfo(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.reservationsService.getCancellationInfo(id, userId);
  }

  @Post('reservations')
  @UseGuards(AccountNotBlockedGuard)
  create(@CurrentUser('id') userId: string, @Body() dto: CreateReservationDto) {
    return this.reservationsService.create(userId, dto);
  }

  @Patch('reservations/:id/confirm')
  confirm(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.reservationsService.confirm(id, userId);
  }

  @Patch('reservations/:id/cancel')
  cancel(@Param('id') id: string, @CurrentUser('id') userId: string, @Body() dto: CancelReservationDto) {
    return this.reservationsService.cancel(id, userId, dto);
  }

  // --- ADMIN ---

  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @Get('admin/reservations')
  adminFindAll(@Query() filters: AdminFilterDto) {
    return this.reservationsService.adminFindAll(filters);
  }

  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @Get('admin/reservations/:id')
  adminFindById(@Param('id') id: string) {
    return this.reservationsService.adminFindById(id);
  }

  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @Patch('admin/reservations/:id/approve')
  approve(@Param('id') id: string, @CurrentUser('id') adminId: string) {
    return this.reservationsService.approve(id, adminId);
  }

  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @Patch('admin/reservations/:id/reject')
  reject(@Param('id') id: string, @CurrentUser('id') adminId: string, @Body() dto: RejectReservationDto) {
    return this.reservationsService.reject(id, adminId, dto);
  }
}
