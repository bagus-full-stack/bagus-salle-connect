import { roomImageMulterConfig } from '../storage/multer.config';
import { Controller, Get, Post, Patch, Delete, Param, Body, Query, UseGuards, UseInterceptors, UploadedFile, ParseBoolPipe, DefaultValuePipe } from '@nestjs/common';
import { RoomsService } from './rooms.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { CheckAvailabilityDto } from './dto/check-availability.dto';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { AuditLog } from '../../common/decorators/audit.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { Role } from '@prisma/client';

@Controller()
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  @Public()
  @Get('rooms')
  findAll(@Query('includeInactive', new DefaultValuePipe(false), ParseBoolPipe) includeInactive: boolean) {
    return this.roomsService.findAll(includeInactive);
  }

  @Public()
  @Get('rooms/availability')
  checkAvailability(@Query() dto: CheckAvailabilityDto) {
    return this.roomsService.checkAvailability(dto);
  }

  @Public()
  @Get('rooms/:id')
  findById(@Param('id') id: string) {
    return this.roomsService.findById(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @Post('admin/rooms')
  @AuditLog('ROOM_CREATED')
  create(@Body() dto: CreateRoomDto, @CurrentUser('id') adminId: string) {
    return this.roomsService.create(dto, adminId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @Patch('admin/rooms/:id')
  @AuditLog('ROOM_UPDATED')
  update(@Param('id') id: string, @Body() dto: UpdateRoomDto, @CurrentUser('id') adminId: string) {
    return this.roomsService.update(id, dto, adminId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @Patch('admin/rooms/:id/deactivate')
  @AuditLog('ROOM_DEACTIVATED')
  deactivate(@Param('id') id: string, @CurrentUser('id') adminId: string) {
    return this.roomsService.deactivate(id, adminId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @Patch('admin/rooms/:id/activate')
  @AuditLog('ROOM_UPDATED')
  activate(@Param('id') id: string, @CurrentUser('id') adminId: string) {
    return this.roomsService.activate(id, adminId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @Post('admin/rooms/:id/images')
  @UseInterceptors(FileInterceptor('file', roomImageMulterConfig))
  addImage(@Param('id') id: string, @UploadedFile() file: any) {
    return this.roomsService.addImage(id, file);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @Delete('admin/rooms/:id/images/:imageId')
  deleteImage(@Param('id') id: string, @Param('imageId') imageId: string) {
    return this.roomsService.deleteImage(id, imageId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @Patch('admin/rooms/:id/images/:imageId/primary')
  setPrimaryImage(@Param('id') id: string, @Param('imageId') imageId: string) {
    return this.roomsService.setPrimaryImage(id, imageId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @Get('admin/rooms/:id/stats')
  getRoomStats(
    @Param('id') id: string, 
    @Query('from') from: string, 
    @Query('to') to: string
  ) {
    const fromDate = from ? new Date(from) : new Date(new Date().setMonth(new Date().getMonth() - 1));
    const toDate = to ? new Date(to) : new Date();
    return this.roomsService.getRoomStats(id, fromDate, toDate);
  }
}
